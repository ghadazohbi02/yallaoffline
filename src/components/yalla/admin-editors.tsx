import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { createPartner, saveActivity, saveEvent } from "@/lib/admin.functions";
import { categories, locations, type Activity } from "@/lib/community";
import type { Tables } from "@/integrations/supabase/types";

export type EventRow = Tables<"events">;

function toDatetimeLocal(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 16);
}

export function ActivityEditorDialog({
  activity,
  open,
  onClose,
  onSaved,
}: {
  activity: Activity | null;
  open: boolean;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const rawPrice = String(f.get("price_amount") ?? "").trim();
    const rawCap = String(f.get("capacity") ?? "").trim();
    const rawDate = String(f.get("starts_at") ?? "").trim();
    try {
      await saveActivity({
        data: {
          ...(activity ? { id: activity.id } : {}),
          title: String(f.get("title") ?? ""),
          category: String(f.get("category") ?? "Pottery"),
          group_name: String(f.get("group_name") ?? "CREATE") as "CREATE" | "CONNECT" | "EXPLORE" | "GROW",
          neighborhood: String(f.get("neighborhood") ?? "Tripoli"),
          description: String(f.get("description") ?? ""),
          price_amount: rawPrice === "" ? null : Number(rawPrice),
          price_includes: String(f.get("price_includes") ?? "Contact to confirm what is included."),
          status: String(f.get("status") ?? "Awaiting Confirmation") as "Awaiting Confirmation" | "Available" | "Coming Soon",
          capacity: rawCap === "" ? null : Number(rawCap),
          starts_at: rawDate ? new Date(rawDate).toISOString() : null,
          supervision: String(f.get("supervision") ?? ""),
          published: f.get("published") === "on",
        },
      });
      onSaved(activity ? "Activity updated and live on the website." : "New activity added to the website.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save activity.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dialog-scroll">
        <DialogTitle>{activity ? "Edit activity" : "Add new activity"}</DialogTitle>
        <DialogDescription>Published activities appear immediately on Home and Explore Activities.</DialogDescription>
        <form onSubmit={submit} className="form-stack">
          <label className="form-label">Title<input className="field mt-1" name="title" defaultValue={activity?.title ?? ""} required minLength={2} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-label">Category
              <select className="field mt-1" name="category" defaultValue={activity?.category ?? "Pottery"}>
                {categories.filter((c) => c !== "All").map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="form-label">Theme
              <select className="field mt-1" name="group_name" defaultValue={activity?.group_name ?? "CREATE"}>
                {["CREATE", "CONNECT", "EXPLORE", "GROW"].map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-label">Neighborhood
              <select className="field mt-1" name="neighborhood" defaultValue={activity?.neighborhood ?? "Tripoli"}>
                {locations.filter((l) => l !== "All locations").map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label className="form-label">Status
              <select className="field mt-1" name="status" defaultValue={activity?.status ?? "Awaiting Confirmation"}>
                <option>Awaiting Confirmation</option><option>Available</option><option>Coming Soon</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-label">Price USD (blank = contact to confirm)<input className="field mt-1" name="price_amount" type="number" min="0" step="0.5" defaultValue={activity?.price_amount ?? ""} /></label>
            <label className="form-label">Capacity (blank = unconfirmed)<input className="field mt-1" name="capacity" type="number" min="0" defaultValue={activity?.capacity ?? ""} /></label>
          </div>
          <label className="form-label">Date & time (optional)<input className="field mt-1" name="starts_at" type="datetime-local" defaultValue={toDatetimeLocal(activity?.starts_at ?? null)} /></label>
          <label className="form-label">Price includes<input className="field mt-1" name="price_includes" defaultValue={activity?.price_includes ?? "Contact to confirm what is included."} /></label>
          <label className="form-label">Supervision note<input className="field mt-1" name="supervision" required defaultValue={activity?.supervision ?? "Supervised by trained and authorized adults."} /></label>
          <label className="form-label">Description<textarea className="field mt-1" name="description" rows={3} required minLength={10} defaultValue={activity?.description ?? ""} /></label>
          <label className="check-label"><input type="checkbox" name="published" defaultChecked={activity ? activity.published : true} />Visible on the website</label>
          {error && <p role="alert" className="error-text">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save activity"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EventEditorDialog({
  event,
  open,
  onClose,
  onSaved,
}: {
  event: EventRow | null;
  open: boolean;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const rawPrice = String(f.get("price_amount") ?? "").trim();
    const rawCap = String(f.get("capacity") ?? "").trim();
    const rawDate = String(f.get("starts_at") ?? "").trim();
    try {
      await saveEvent({
        data: {
          ...(event ? { id: event.id } : {}),
          title: String(f.get("title") ?? ""),
          neighborhood: String(f.get("neighborhood") ?? "Tripoli"),
          description: String(f.get("description") ?? ""),
          price_amount: rawPrice === "" ? null : Number(rawPrice),
          capacity: rawCap === "" ? null : Number(rawCap),
          starts_at: rawDate ? new Date(rawDate).toISOString() : null,
          status: String(f.get("status") ?? "Awaiting Confirmation"),
          is_demo: f.get("is_demo") === "on",
          published: f.get("published") === "on",
        },
      });
      onSaved(event ? "Event updated on the website." : "New event published to Events & Join.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save event.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dialog-scroll">
        <DialogTitle>{event ? "Edit event" : "Add new event"}</DialogTitle>
        <DialogDescription>Published events appear immediately on Events & Join.</DialogDescription>
        <form onSubmit={submit} className="form-stack">
          <label className="form-label">Event title<input className="field mt-1" name="title" defaultValue={event?.title ?? ""} required minLength={2} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-label">Neighborhood<input className="field mt-1" name="neighborhood" defaultValue={event?.neighborhood ?? "Tripoli"} required /></label>
            <label className="form-label">Status
              <select className="field mt-1" name="status" defaultValue={event?.status ?? "Awaiting Confirmation"}>
                <option>Awaiting Confirmation</option><option>Available</option><option>Coming Soon</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="form-label">Price USD (blank = contact)<input className="field mt-1" name="price_amount" type="number" min="0" step="0.5" defaultValue={event?.price_amount ?? ""} /></label>
            <label className="form-label">Capacity<input className="field mt-1" name="capacity" type="number" min="0" defaultValue={event?.capacity ?? ""} /></label>
          </div>
          <label className="form-label">Date & time<input className="field mt-1" name="starts_at" type="datetime-local" defaultValue={toDatetimeLocal(event?.starts_at ?? null)} /></label>
          <label className="form-label">Description<textarea className="field mt-1" name="description" rows={3} required minLength={10} defaultValue={event?.description ?? ""} /></label>
          <label className="check-label"><input type="checkbox" name="is_demo" defaultChecked={event ? event.is_demo : false} />Mark as demonstration event preview</label>
          <label className="check-label"><input type="checkbox" name="published" defaultChecked={event ? event.published : true} />Visible on the website</label>
          {error && <p role="alert" className="error-text">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save event"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PartnerCreateDialog({
  open,
  onClose,
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    const contact = String(f.get("authorized_contact") ?? "").trim();
    try {
      await createPartner({
        data: {
          name: String(f.get("name") ?? ""),
          neighborhood: String(f.get("neighborhood") ?? "Tripoli"),
          verification_status: String(f.get("verification_status") ?? "Awaiting Confirmation") as "Verified Partner" | "Awaiting Confirmation" | "Information Needed",
          authorized_contact: contact || null,
        },
      });
      onSaved("New place / partner added to the website.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add place.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dialog-scroll">
        <DialogTitle>Add new place / partner</DialogTitle>
        <DialogDescription>New places appear under Partner verification status on Explore Activities.</DialogDescription>
        <form onSubmit={submit} className="form-stack">
          <label className="form-label">Place / partner name<input className="field mt-1" name="name" required minLength={2} /></label>
          <label className="form-label">Neighborhood<input className="field mt-1" name="neighborhood" defaultValue="Tripoli" required /></label>
          <label className="form-label">Verification status
            <select className="field mt-1" name="verification_status" defaultValue="Awaiting Confirmation">
              <option>Awaiting Confirmation</option><option>Verified Partner</option><option>Information Needed</option>
            </select>
          </label>
          <label className="form-label">Authorized contact (internal, optional)<input className="field mt-1" name="authorized_contact" /></label>
          {error && <p role="alert" className="error-text">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Adding…" : "Add place"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}