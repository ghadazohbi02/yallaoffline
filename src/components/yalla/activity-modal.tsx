import { useState } from "react";
import { MapPin, Users, ShieldCheck, Calendar, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useSession } from "./session";
import { requestPlace } from "@/lib/community.functions";
import { activityImage, availability, priceLabel, type Activity } from "@/lib/community";
import type { Tables } from "@/integrations/supabase/types";

export type EventItem = Tables<"events">;

export function ActivityCard({ activity, onSelect }: { activity: Activity; onSelect: (a: Activity) => void }) {
  const status = availability(activity);
  return (
    <article className="activity-card">
      <div className="activity-photo">
        <img src={activityImage(activity)} alt={activity.title} loading="lazy" />
        <span className="activity-badge">{activity.category}</span>
      </div>
      <div className="activity-content">
        <h3>{activity.title}</h3>
        <p className="activity-meta"><MapPin />{activity.neighborhood}, Tripoli</p>
        <p className="activity-meta"><Users />Ages {activity.min_age}–{activity.max_age} · {status}</p>
        <div className="activity-bottom">
          <span className="activity-price">{priceLabel(activity)}</span>
          <Button size="sm" variant="secondary" onClick={() => onSelect(activity)}>
            View details<ArrowRight />
          </Button>
        </div>
      </div>
    </article>
  );
}

export function ParticipationDialog({
  item,
  kind,
  onClose,
}: {
  item: Activity | EventItem | null;
  kind: "activity" | "event";
  onClose: () => void;
}) {
  const { user, openJoin } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function close() {
    setError("");
    setDone(false);
    onClose();
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!item) return;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      await requestPlace({
        data: {
          kind,
          id: item.id,
          name: String(f.get("name") ?? ""),
          age: Number(f.get("age")),
          guardian: String(f.get("guardian") ?? ""),
          consent: true,
          transport: f.get("transport") === "on",
        },
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your request.");
    } finally {
      setBusy(false);
    }
  }

  if (!item) return null;
  const isActivity = kind === "activity";
  const act = isActivity ? (item as Activity) : null;
  const ev = !isActivity ? (item as EventItem) : null;
  const status = availability(item);

  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && close()}>
      <DialogContent className="dialog-scroll">
        <img src={activityImage(item)} alt={item.title} className="dialog-image" />
        <DialogTitle className="text-2xl font-bold">{item.title}</DialogTitle>
        <DialogDescription>
          {item.neighborhood}, Tripoli · Ages {item.min_age}–{item.max_age} · {status}
        </DialogDescription>

        {done ? (
          <div className="success-panel">
            <CheckCircle2 />
            <h3>Request received</h3>
            <p>
              Your request is pending organizer confirmation. Availability changes only after guardian consent,
              venue, schedule, and supervision are verified.
            </p>
            <Button className="mt-5" onClick={close}>Back to browsing</Button>
          </div>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
            <div className="status-note">
              <p><strong>Price:</strong> {priceLabel(item)}{act ? ` (${act.price_includes})` : ""}</p>
              <p className="mt-1">
                <strong>Schedule:</strong>{" "}
                {item.starts_at ? new Date(item.starts_at).toLocaleString() : "Date and time awaiting confirmation"}
              </p>
              {act && <p className="mt-1"><strong>Supervision:</strong> {act.supervision}</p>}
              {ev?.is_demo && (
                <p className="mt-1">
                  <strong>Demonstration event:</strong> Sample community event preview. Date, venue, and supervision are not yet confirmed.
                </p>
              )}
            </div>

            {!user ? (
              <div className="status-note flex flex-col gap-3">
                <p>Create a private account or sign in to request a place with guardian consent.</p>
                <Button onClick={() => { close(); openJoin(); }}>Sign in or join Yalla Offline</Button>
              </div>
            ) : (
              <form onSubmit={submit} className="form-stack">
                <label className="form-label">
                  Participant full name
                  <input className="field mt-2" name="name" required minLength={2} maxLength={100} />
                </label>
                <label className="form-label">
                  Participant age (14–18)
                  <select className="field mt-2" name="age" defaultValue="16">
                    {[14, 15, 16, 17, 18].map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <label className="form-label">
                  Parent or guardian phone / email
                  <input
                    className="field mt-2"
                    name="guardian"
                    required
                    minLength={5}
                    maxLength={150}
                    placeholder="Guardian name and phone or email"
                  />
                </label>
                <label className="check-label">
                  <input type="checkbox" name="transport" />
                  I may need supervised transportation support if available.
                </label>
                <label className="check-label">
                  <input type="checkbox" required />
                  My parent or guardian consents to this request. I understand this is not a confirmed booking until
                  organizers verify guardian consent, venue, schedule, and supervision.
                </label>
                {error && <p role="alert" className="error-text">{error}</p>}
                <Button disabled={busy} type="submit" className="h-11">
                  {busy ? "Sending request…" : "Request a place"}
                </Button>
              </form>
            )}
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck size={14} />Private request · <Calendar size={14} />No automatic booking
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}