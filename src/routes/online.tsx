import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Play, Pause, RotateCcw, BookOpen, ShieldCheck, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/yalla/session";
import { catalogueOptions, saveReflection } from "@/lib/community.functions";
import { pageHead } from "@/lib/community";

export const Route = createFileRoute("/online")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogueOptions),
  head: () =>
    pageHead(
      "Online Corner & Safety",
      "Take a Phone-Free Hour, explore digital well-being reflections and articles, and review Yalla Offline youth safeguarding standards."
    ),
  component: OnlinePage,
});

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function OnlinePage() {
  const { data } = useSuspenseQuery(catalogueOptions);
  const { user, openJoin } = useSession();
  const [seconds, setSeconds] = useState(3600);
  const [running, setRunning] = useState(false);
  const [challengeId, setChallengeId] = useState(data.challenges[0]?.id ?? "phone-free");
  const [reflection, setReflection] = useState("");
  const [refBusy, setRefBusy] = useState(false);
  const [refMsg, setRefMsg] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!running || seconds <= 0) return;
    const id = window.setInterval(() => {
      setSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, seconds]);

  async function submitReflection(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setRefBusy(true);
    setRefMsg("");
    try {
      await saveReflection({ data: { challenge: challengeId, reflection } });
      setReflection("");
      setRefMsg("Your private reflection has been saved.");
    } catch (err) {
      setRefMsg(err instanceof Error ? err.message : "Could not save reflection.");
    } finally {
      setRefBusy(false);
    }
  }

  const safetyPillars = data.safety.filter((s) => !["privacy-policy", "terms"].includes(s.id));

  return (
    <>
      <section className="page-heading">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Digital well-being & youth protection</p>
          <h1>Online Corner & Safety</h1>
          <p>
            Gentle tools for stepping away from your screen, non-judgmental reflections, and clear safeguarding
            information for youth and parents.
          </p>
        </div>
      </section>

      <section className="section site-container">
        <div className="challenge-grid">
          <div className="tool-panel">
            <p className="eyebrow section-eyebrow">Offline challenge</p>
            <h2 className="mt-2">Phone-Free Hour</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Set your phone aside for 60 minutes—or start with 15 minutes. No streaks, no scores, just a calm break.
            </p>
            <div className="timer" aria-live="polite">{formatClock(seconds)}</div>
            <div className="timer-controls">
              <Button onClick={() => setRunning((r) => !r)}>
                {running ? <><Pause size={15} />Pause</> : <><Play size={15} />Start</>}
              </Button>
              <Button variant="outline" onClick={() => { setRunning(false); setSeconds(3600); }}>
                <RotateCcw size={15} />60 min
              </Button>
              <Button variant="outline" onClick={() => { setRunning(false); setSeconds(900); }}>
                15 min
              </Button>
            </div>

            <div className="mt-6 pt-5 border-t border-border">
              <h3 className="font-bold text-sm mb-2">Private reflection (only visible to you)</h3>
              {!user ? (
                <p className="text-xs text-muted-foreground">
                  <Button variant="link" className="p-0 h-auto" onClick={openJoin}>Sign in</Button> to save private reflections after an offline challenge.
                </p>
              ) : (
                <form onSubmit={submitReflection} className="form-stack">
                  <select className="field" aria-label="Challenge" value={challengeId} onChange={(e) => setChallengeId(e.target.value)}>
                    {data.challenges.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                  <textarea
                    className="field"
                    rows={2}
                    required
                    maxLength={1000}
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="How did stepping offline feel today?"
                  />
                  {refMsg && <p className="text-xs text-foreground">{refMsg}</p>}
                  <Button type="submit" size="sm" disabled={refBusy}>
                    {refBusy ? "Saving…" : "Save private reflection"}
                  </Button>
                </form>
              )}
            </div>
          </div>

          <div className="tool-panel">
            <p className="eyebrow section-eyebrow">Check-in quiz · No scores</p>
            <h2 className="mt-2">Healthy Digital Habits</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Pick what feels closest to you to read a short reflection. Nothing here is ranked or shared.
            </p>
            <div className="grid gap-5 mt-5">
              {data.questions.map((q) => {
                const opts = Array.isArray(q.options) ? q.options.map(String) : [];
                const picked = answers[q.id];
                return (
                  <div key={q.id}>
                    <p className="font-semibold text-sm">{q.question}</p>
                    {opts.map((opt, idx) => (
                      <Button
                        key={idx}
                        type="button"
                        variant={picked === idx ? "secondary" : "outline"}
                        className="quiz-option"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      >
                        {opt}
                      </Button>
                    ))}
                    {picked !== undefined && (
                      <p className="status-note mt-2 flex gap-2 items-start">
                        <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                        <span>{q.explanation}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="section soft-band">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Short reads</p>
          <h2>Understanding social media & well-being</h2>
          <p className="section-subtitle mb-6">
            General educational resources. Sensitive mental health topics require qualified specialists—please speak with a trusted adult if you need support.
          </p>
          <div className="article-grid">
            {data.articles.map((art) => (
              <article className="article bg-card" key={art.id}>
                <BookOpen size={22} />
                <p className="text-xs text-muted-foreground mb-1">{art.read_minutes} min read</p>
                <h3>{art.title}</h3>
                <p>{art.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section site-container">
        <p className="eyebrow section-eyebrow">Parents, guardians & youth safety</p>
        <h2>Our safeguarding commitments</h2>
        <p className="section-subtitle">
          Every offline experience on Yalla Offline is built around youth safety, privacy, and guardian consent.
        </p>
        <div className="safety-grid">
          {safetyPillars.map((item) => (
            <div key={item.id}>
              <ShieldCheck size={20} className="text-slate" />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
        <div className="status-note mt-8 flex items-start gap-2">
          <Sparkles size={16} className="shrink-0 mt-0.5" />
          <span>
            Official safeguarding contact details will be published here once approved by Yalla Offline organizers. If
            you feel unsafe right now, speak immediately with a trusted parent, guardian, teacher, or local emergency services.
          </span>
        </div>
      </section>
    </>
  );
}