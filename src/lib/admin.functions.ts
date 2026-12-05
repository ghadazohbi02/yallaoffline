import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

async function assertAdmin(supabase: Parameters<Parameters<typeof createServerFn>[0] extends never ? never : never>[0] extends never ? any : any, userId: string) {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Administrator access is required.");
}

export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const [actRegs, evRegs, ideas, partners, activities, events] = await Promise.all([
      context.supabase.from("activity_registrations").select("*,activities(title)").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("event_registrations").select("*,events(title)").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("youth_ideas").select("*").order("created_at", { ascending: false }).limit(100),
      context.supabase.from("activity_partners").select("*").order("name").limit(100),
      context.supabase.from("activities").select("*").order("created_at").limit(100),
      context.supabase.from("events").select("*").order("created_at").limit(50),
    ]);
    for (const r of [actRegs, evRegs, ideas, partners, activities, events]) {
      if (r.error) throw new Error(r.error.message);
    }
    return {
      actRegs: actRegs.data ?? [],
      evRegs: evRegs.data ?? [],
      ideas: ideas.data ?? [],
      partners: partners.data ?? [],
      activities: activities.data ?? [],
      events: events.data ?? [],
    };
  });

export const updateRegistrationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      kind: z.enum(["activity", "event"]),
      id: z.string().uuid(),
      status: z.enum(["Pending Confirmation", "Confirmed", "Cancelled", "Waitlisted"]),
      guardian_verified: z.boolean(),
    })
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const table = data.kind === "activity" ? "activity_registrations" : "event_registrations";
    const { error } = await context.supabase
      .from(table)
      .update({ status: data.status, guardian_verified: data.guardian_verified })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const activityInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  group_name: z.enum(["CREATE", "CONNECT", "EXPLORE", "GROW"]),
  neighborhood: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(1000),
  price_amount: z.number().min(0).nullable(),
  price_includes: z.string().trim().max(250),
  status: z.enum(["Awaiting Confirmation", "Available", "Coming Soon"]),
  capacity: z.number().int().min(0).nullable(),
  starts_at: z.string().nullable(),
  supervision: z.string().trim().min(5).max(300),
  published: z.boolean(),
});

export const saveActivity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(activityInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...fields } = data;
    const r = id
      ? await context.supabase.from("activities").update(fields).eq("id", id)
      : await context.supabase.from("activities").insert(fields);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

const eventInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(120),
  neighborhood: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(1000),
  price_amount: z.number().min(0).nullable(),
  capacity: z.number().int().min(0).nullable(),
  starts_at: z.string().nullable(),
  status: z.string().trim().min(2).max(60),
  is_demo: z.boolean(),
  published: z.boolean(),
});

export const saveEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(eventInput)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...fields } = data;
    const r = id
      ? await context.supabase.from("events").update(fields).eq("id", id)
      : await context.supabase.from("events").insert(fields);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const createPartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      name: z.string().trim().min(2).max(120),
      neighborhood: z.string().trim().min(2).max(80),
      verification_status: z.enum(["Verified Partner", "Awaiting Confirmation", "Information Needed"]),
      authorized_contact: z.string().trim().max(150).nullable(),
    })
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("activity_partners").insert({
      ...data,
      verified_at: data.verification_status === "Verified Partner" ? new Date().toISOString() : null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const reviewYouthIdea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), status: z.enum(["Pending Review", "Approved", "Rejected"]) }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("youth_ideas").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updatePartnerVerification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      verification_status: z.enum(["Verified Partner", "Awaiting Confirmation", "Information Needed"]),
    })
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("activity_partners")
      .update({
        verification_status: data.verification_status,
        verified_at: data.verification_status === "Verified Partner" ? new Date().toISOString() : null,
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });