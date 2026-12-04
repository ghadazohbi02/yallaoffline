import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, Users, Calendar, Lightbulb, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParticipationDialog, type EventItem } from "@/components/yalla/activity-modal";
import { useSession } from "@/components/yalla/session";
import { catalogueOptions, submitIdea } from "@/lib/community.functions";
import { activityImage, availability, pageHead, priceLabel } from "@/lib/community";

export const Route = createFileRoute("/events")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogueOptions),
  head: () =>
    pageHead(
      "Events & Join",
      "Preview community offline events in Tripoli, learn how safe registration works, and share an activity idea."
    ),
  component: EventsPage,
});

function EventsPage() {
  const { data } = useSuspenseQuery(catalogueOptions);
  const { user, openJoin } = useSession();
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [ideaText, setIdeaText] = useState("");
  const [ideaBusy, setIdeaBusy] = useState(false);
  const [ideaError, setIdeaError] = useState("");
  const [ideaDone, setIdeaDone] = useState(false);

  async function handleIdea(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIdeaBusy(true);
    setIdeaError("");
    try {
      await submitIdea({ data: { idea: ideaText } });
      setIdeaText("");
      setIdeaDone(true);
    } catch (err) {
      setIdeaError(err instanceof Error ? err.message : "Could not submit your idea.");
    } finally {
      setIdeaBusy(false);
    }
  }

  return (
    <>
      <section className="page-heading">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Community gatherings</p>
          <h1>Events & Join</h1>
          <p>
            See upcoming offline community days, understand our guardian-approved joining steps, and suggest what
            you want to see next in Tripoli.
          </p>
        </div>
      </section>

      <section className="section site-container">
        {data.events.map((ev) => (
          <div className="event-feature mb-8" key={ev.id}>
            <img src={activityImage(ev)} alt={ev.title} />
            <div className="event-info">
              <p className="eyebrow text-turquoise mb-3">
                {ev.is_demo ? "Demonstration Event Preview" : "Community Event"}
              </p>
              <h2>{ev.title}</h2>
              <p className="mt-3 text-sm leading-relaxed">{ev.description}</p>
              <div className="mt-5">
                <p className="activity-meta"><MapPin />{ev.neighborhood}, Tripoli</p>
                <p className="activity-meta"><Users />Ages {ev.min_age}–{ev.max_age} · {availability(ev)}</p>
                <p className="activity-meta">
                  <Calendar />
                  {ev.starts_at ? new Date(ev.starts_at).toLocaleString() : "Date & venue awaiting confirmation"} · {priceLabel(ev)}
                </p>
              </div>
              <Button className="mt-6" onClick={() => setSelected(ev)}>
                Register interest
              </Button>
            </div>
          </div>
        ))}
      </section>

      <section className="section soft-band">
        <div className="site-container two-column">
          <div>
            <p className="eyebrow section-eyebrow">Safe by design</p>
            <h2>How joining works</h2>
            <div className="steps">
              <div className="step"><span>1</span>Create a private youth (14–18) or parent/guardian account.</div>
              <div className="step"><span>2</span>Choose an activity or event and send a request with guardian contact details.</div>
              <div className="step"><span>3</span>Organizers verify guardian consent, venue, schedule, and adult supervision before confirming your place.</div>
            </div>
            {!user && (
              <Button className="mt-6" onClick={openJoin}>Create a private account</Button>
            )}
          </div>

          <div className="tool-panel">
            <p className="eyebrow section-eyebrow">Youth voice</p>
            <h2 className="mt-2">Suggest an offline activity</h2>
            <p className="text-sm text-muted-foreground mt-2">
              All community ideas are reviewed by organizers before appearing publicly. Do not include personal contact details.
            </p>
            {ideaDone ? (
              <div className="success-panel">
                <CheckCircle2 />
                <h3>Idea sent for review</h3>
                <p>Thank you! Organizers review every idea before sharing it with the community.</p>
                <Button variant="outline" className="mt-4" onClick={() => setIdeaDone(false)}>Share another idea</Button>
              </div>
            ) : !user ? (
              <div className="status-note mt-4 flex flex-col gap-3">
                <p>Sign in to share an activity idea for Tripoli.</p>
                <Button onClick={openJoin}>Sign in or join</Button>
              </div>
            ) : (
              <form onSubmit={handleIdea} className="form-stack mt-4">
                <label className="form-label">
                  Your idea (10–1000 characters)
                  <textarea
                    className="field mt-2"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={1000}
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    placeholder="Example: A weekend photography walk around Mina with disposable cameras."
                  />
                </label>
                {ideaError && <p role="alert" className="error-text">{ideaError}</p>}
                <Button disabled={ideaBusy} type="submit">
                  <Lightbulb size={15} />{ideaBusy ? "Submitting…" : "Send idea for review"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {data.ideas.length > 0 && (
        <section className="section site-container">
          <p className="eyebrow section-eyebrow">Community board</p>
          <h2>Approved youth ideas</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-5">
            {data.ideas.map((item) => (
              <div className="tool-panel !p-5" key={item.id}>
                <p className="text-sm leading-relaxed">{item.idea}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <ParticipationDialog item={selected} kind="event" onClose={() => setSelected(null)} />
    </>
  );
}