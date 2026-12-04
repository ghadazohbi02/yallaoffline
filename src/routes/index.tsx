import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Palette, Users, Compass, Sprout, ShieldCheck, HeartHandshake, Sparkles, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TrustStrip } from "@/components/yalla/shell";
import { useSession } from "@/components/yalla/session";
import { ActivityCard, ParticipationDialog } from "@/components/yalla/activity-modal";
import { catalogueOptions } from "@/lib/community.functions";
import { images, pageHead, type Activity } from "@/lib/community";

const groups = [
  {
    key: "CREATE",
    title: "CREATE",
    text: "Pottery, canvas painting, drawing, and hands-on crafts.",
    image: images["pottery"] ?? images["hero"] ?? "",
    icon: Palette,
  },
  {
    key: "CONNECT",
    title: "CONNECT",
    text: "Board games, team challenges, and respectful dialogue circles.",
    image: images["hero"] ?? "",
    icon: Users,
  },
  {
    key: "EXPLORE",
    title: "EXPLORE",
    text: "Guided walks, outdoor group games, and supervised horse riding.",
    image: images["painting"] ?? images["hero"] ?? "",
    icon: Compass,
  },
  {
    key: "GROW",
    title: "GROW",
    text: "Specialist-led workshops on confidence, communication, and screen habits.",
    image: images["hero"] ?? "",
    icon: Sprout,
  },
];

const benefits = [
  { icon: ShieldCheck, title: "Safe & Supervised", text: "Every offline experience requires verified venues, trained supervision, and guardian consent." },
  { icon: HeartHandshake, title: "Real Friendships", text: "Meet young people across Tripoli neighborhoods face-to-face without social media pressure." },
  { icon: Sparkles, title: "No Likes or Rankings", text: "Zero public profiles, scores, or comparisons—just real experiences at your own pace." },
  { icon: Clock, title: "Mindful Breaks", text: "Step away from endless scrolling with structured offline hours and creative hobbies." },
];

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogueOptions),
  head: () =>
    pageHead(
      "Less scrolling. More living.",
      "Supervised offline activities, creative workshops, and real-life community for youth aged 14–18 in Tripoli, Lebanon."
    ),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(catalogueOptions);
  const { user, openJoin } = useSession();
  const [selected, setSelected] = useState<Activity | null>(null);
  const featured = data.activities.slice(0, 6);

  return (
    <>
      <section className="hero">
        <img src={images["hero"]} alt="Young people creating and connecting offline in Tripoli" className="hero-photo" />
        <div className="site-container hero-inner">
          <p className="eyebrow hero-eyebrow">Tripoli, Lebanon · Youth 14–18</p>
          <h1>
            Less scrolling. <span>More living.</span>
          </h1>
          <p className="hero-copy">
            Trade endless feeds for clay, canvas, outdoor walks, and real conversation. Supervised offline
            activities built for young people in Tripoli.
          </p>
          <div className="hero-buttons">
            <Button asChild className="hero-button">
              <Link to="/explore">
                Explore activities<ArrowRight />
              </Link>
            </Button>
            <Button variant="ghost" className="hero-button hero-secondary" onClick={user ? undefined : openJoin} asChild={!!user}>
              {user ? <Link to="/events">See community events</Link> : <span>Join the community</span>}
            </Button>
          </div>
          <p className="hero-footnote">
            <ShieldCheck size={14} />Guardian consent required · No public profiles or rankings
          </p>
          <div className="hero-stamp">Disconnect to reconnect</div>
        </div>
      </section>

      <TrustStrip />

      <section className="site-container intro">
        <h2>A real-life community for young people in Tripoli</h2>
        <p>
          Yalla Offline brings teenagers aged 14–18 together for supervised creative workshops, outdoor activities,
          and honest conversations about digital well-being. Every activity listing is transparent about what is
          confirmed and what is still awaiting partner verification.
        </p>
      </section>

      <section className="section site-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow section-eyebrow">Four ways to step offline</p>
            <h2>Find what sparks your curiosity</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-foreground inline-flex items-center gap-1">
            Browse all activities<ArrowRight size={15} />
          </Link>
        </div>
        <div className="category-grid">
          {groups.map((g) => (
            <div className="category-card" key={g.key}>
              <div className="category-image">
                <img src={g.image} alt={g.title} loading="lazy" />
                <span className="category-symbol"><g.icon size={18} /></span>
              </div>
              <div className="category-body">
                <h3>{g.title}</h3>
                <p>{g.text}</p>
                <Link to="/explore" search={{ group: g.key }}>
                  Explore {g.title.toLowerCase()}<ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section soft-band">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Why Yalla Offline</p>
          <h2>Designed for safety, trust, and real connection</h2>
          <div className="benefit-grid">
            {benefits.map((b) => (
              <div className="benefit" key={b.title}>
                <b.icon />
                <div>
                  <h3>{b.title}</h3>
                  <p>{b.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section site-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow section-eyebrow">Activity catalogue</p>
            <h2>Experiences taking shape across Tripoli</h2>
            <p className="section-subtitle">
              Venues, prices, and schedules marked as awaiting confirmation are verified with local partners before any booking is confirmed.
            </p>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-foreground inline-flex items-center gap-1">
            Filter all {data.activities.length}<ArrowRight size={15} />
          </Link>
        </div>
        <div className="activity-grid">
          {featured.map((a) => (
            <ActivityCard key={a.id} activity={a} onSelect={setSelected} />
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div className="site-container cta-inner">
          <div>
            <h2>Ready for your next offline hour?</h2>
            <p className="section-subtitle">
              Explore the Online Corner for a phone-free challenge, or create a private account to request an activity.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="secondary">
              <Link to="/online">Try Phone-Free Hour</Link>
            </Button>
            {!user && <Button onClick={openJoin}>Join the community</Button>}
          </div>
        </div>
      </section>

      <ParticipationDialog item={selected} kind="activity" onClose={() => setSelected(null)} />
    </>
  );
}
