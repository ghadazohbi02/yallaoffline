import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/yalla/session";
import {
  getAdminData,
  reviewYouthIdea,
  updatePartnerVerification,
  updateRegistrationStatus,
} from "@/lib/admin.functions";
import { pageHead } from "@/lib/community";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Administration", "Protected organizer review panel for Yalla Offline."),
  component: AdminPage,
});

function AdminPage() {
  const { user, openJoin } = useSession();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"activities" | "events" | "ideas" | "partners">("activities");
  const [notice, setNotice] = useState("");

  const adminQuery = useQuery({
    queryKey: ["admin-data", user?.id],
    queryFn: () => getAdminData(),
    enabled: !!user,
    retry: false,
  });

  async function refresh(msg: string) {
    setNotice(msg);
    await queryClient.invalidateQueries({ queryKey: ["admin-data", user?.id] });
    await queryClient.invalidateQueries({ queryKey: ["catalogue"] });
  }

  return (
    <>
      <section className="page-heading">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Protected organizer area</p>
          <h1>Administration</h1>
          <p>Review participation requests, verify guardian consent, approve youth ideas, and manage partner status.</p>
        </div>
      </section>

      <section className="section site-container">
        {!user ? (
          <div className="status-note flex flex-col gap-3 max-w-lg">
            <p>Sign in with an authorized administrator account to access this page.</p>
            <Button onClick={openJoin} className="w-fit">Sign in</Button>
          </div>
        ) : adminQuery.isLoading ? (
          <p className="text-sm text-muted-foreground">Checking administrator access…</p>
        ) : adminQuery.error ? (
          <div className="status-note max-w-lg flex items-center gap-2">
            <ShieldCheck size={18} />
            <span>Administrator access is restricted to authorized Yalla Offline organizers.</span>
          </div>
        ) : adminQuery.data ? (
          <>
            <div className="admin-tabs">
              {(["activities", "events", "ideas", "partners"] as const).map((t) => (
                <Button key={t} variant={tab === t ? "secondary" : "outline"} onClick={() => setTab(t)}>
                  {t === "activities"
                    ? `Activity requests (${adminQuery.data.actRegs.length})`
                    : t === "events"
                      ? `Event requests (${adminQuery.data.evRegs.length})`
                      : t === "ideas"
                        ? `Youth ideas (${adminQuery.data.ideas.length})`
                        : `Partners (${adminQuery.data.partners.length})`}
                </Button>
              ))}
            </div>
            {notice && <p className="status-note mb-4">{notice}</p>}

            {tab === "activities" && (
              <div>
                {adminQuery.data.actRegs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activity requests yet.</p>
                ) : (
                  adminQuery.data.actRegs.map((r) => (
                    <div className="admin-row" key={r.id}>
                      <div>
                        <h3>{r.participant_name} (Age {r.participant_age}) — {r.activities?.title ?? "Activity"}</h3>
                        <p>Guardian: {r.guardian_contact} · Status: {r.status} · Guardian verified: {r.guardian_verified ? "Yes" : "No"}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            try {
                              await updateRegistrationStatus({ data: { kind: "activity", id: r.id, status: "Confirmed", guardian_verified: true } });
                              await refresh("Registration confirmed.");
                            } catch (err) {
                              setNotice(err instanceof Error ? err.message : "Update failed.");
                            }
                          }}
                        >
                          Verify & confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            try {
                              await updateRegistrationStatus({ data: { kind: "activity", id: r.id, status: "Waitlisted", guardian_verified: r.guardian_verified } });
                              await refresh("Moved to waitlist.");
                            } catch (err) {
                              setNotice(err instanceof Error ? err.message : "Update failed.");
                            }
                          }}
                        >
                          Waitlist
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "events" && (
              <div>
                {adminQuery.data.evRegs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No event requests yet.</p>
                ) : (
                  adminQuery.data.evRegs.map((r) => (
                    <div className="admin-row" key={r.id}>
                      <div>
                        <h3>{r.participant_name} (Age {r.participant_age}) — {r.events?.title ?? "Event"}</h3>
                        <p>Guardian: {r.guardian_contact} · Status: {r.status}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                            await updateRegistrationStatus({ data: { kind: "event", id: r.id, status: "Waitlisted", guardian_verified: r.guardian_verified } });
                            await refresh("Event request updated.");
                          } catch (err) {
                            setNotice(err instanceof Error ? err.message : "Update failed.");
                          }
                        }}
                      >
                        Waitlist
                      </Button>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "ideas" && (
              <div>
                {adminQuery.data.ideas.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No youth ideas submitted yet.</p>
                ) : (
                  adminQuery.data.ideas.map((idea) => (
                    <div className="admin-row" key={idea.id}>
                      <div>
                        <h3>{idea.idea}</h3>
                        <p>Status: {idea.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={async () => {
                            await reviewYouthIdea({ data: { id: idea.id, status: "Approved" } });
                            await refresh("Idea approved.");
                          }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            await reviewYouthIdea({ data: { id: idea.id, status: "Rejected" } });
                            await refresh("Idea rejected.");
                          }}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "partners" && (
              <div>
                {adminQuery.data.partners.map((p) => (
                  <div className="admin-row" key={p.id}>
                    <div>
                      <h3>{p.name} — {p.neighborhood}</h3>
                      <p>Status: {p.verification_status}</p>
                    </div>
                    <div className="flex gap-2">
                      {(["Verified Partner", "Awaiting Confirmation", "Information Needed"] as const).map((st) => (
                        <Button
                          key={st}
                          size="sm"
                          variant={p.verification_status === st ? "secondary" : "outline"}
                          onClick={async () => {
                            await updatePartnerVerification({ data: { id: p.id, verification_status: st } });
                            await refresh(`${p.name} set to ${st}.`);
                          }}
                        >
                          {st}
                        </Button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : null}
      </section>
    </>
  );
}