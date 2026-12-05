import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, RotateCcw, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActivityCard, ParticipationDialog } from "@/components/yalla/activity-modal";
import { catalogueOptions } from "@/lib/community.functions";
import {
  categories,
  locations,
  emptyFilters,
  filterActivities,
  pageHead,
  type Activity,
  type Filters,
} from "@/lib/community";

export const Route = createFileRoute("/explore")({
  validateSearch: (search: Record<string, unknown>): { group?: string } =>
    typeof search["group"] === "string" ? { group: search["group"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogueOptions),
  head: () =>
    pageHead(
      "Explore Activities",
      "Search and filter supervised offline activities for ages 14–18 across Tripoli neighborhoods."
    ),
  component: ExplorePage,
});

const priceOptions = ["Any price", "Free", "Under $5", "$5–$10", "$10–$20", "Above $20", "Contact to confirm"];
const ageOptions = ["All ages", "14–15", "16–18", "14–18"];
const availabilityOptions = ["Any availability", "Available", "Almost Full", "Fully Booked", "Awaiting Confirmation"];
const dateOptions = ["Any date", "This Week", "This Month"];
const groupOptions = ["All", "CREATE", "CONNECT", "EXPLORE", "GROW"];

function ExplorePage() {
  const { group } = Route.useSearch();
  const { data } = useSuspenseQuery(catalogueOptions);
  const [filters, setFilters] = useState<Filters>({ ...emptyFilters, group: group || "All" });
  const [selected, setSelected] = useState<Activity | null>(null);

  const results = filterActivities(data.activities, filters);
  const hasFilters = Object.entries(filters).some(([k, v]) => v !== emptyFilters[k as keyof Filters]);

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <>
      <section className="page-heading">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Activity catalogue</p>
          <h1>Explore Offline Activities</h1>
          <p>
            Discover creative, outdoor, social, and growth activities across Tripoli. Pricing, venues, and dates
            marked as awaiting confirmation are verified with partners before participation.
          </p>
        </div>
      </section>

      <section className="section site-container">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="search-field">
            <Search />
            <input
              type="search"
              aria-label="Search activities"
              placeholder="Search pottery, painting, Mina, outdoor..."
              value={filters.search}
              onChange={(e) => update("search", e.target.value)}
            />
          </div>
          <select
            aria-label="Filter by theme"
            className="field w-auto min-w-[140px]"
            value={filters.group}
            onChange={(e) => update("group", e.target.value)}
          >
            {groupOptions.map((g) => (
              <option key={g} value={g}>{g === "All" ? "All themes" : g}</option>
            ))}
          </select>
          {hasFilters && (
            <Button variant="outline" onClick={() => setFilters(emptyFilters)}>
              <RotateCcw size={15} />Reset
            </Button>
          )}
        </div>

        <div className="filter-row">
          <select aria-label="Category" className="field" value={filters.category} onChange={(e) => update("category", e.target.value)}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Location" className="field" value={filters.location} onChange={(e) => update("location", e.target.value)}>
            {locations.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select aria-label="Price" className="field" value={filters.price} onChange={(e) => update("price", e.target.value)}>
            {priceOptions.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select aria-label="Age group" className="field" value={filters.age} onChange={(e) => update("age", e.target.value)}>
            {ageOptions.map((a) => <option key={a}>{a}</option>)}
          </select>
          <select aria-label="Availability" className="field" value={filters.availability} onChange={(e) => update("availability", e.target.value)}>
            {availabilityOptions.map((a) => <option key={a}>{a}</option>)}
          </select>
          <select aria-label="Date" className="field" value={filters.date} onChange={(e) => update("date", e.target.value)}>
            {dateOptions.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>

        <p className="text-xs text-muted-foreground mb-5">
          Showing {results.length} of {data.activities.length} activities
        </p>

        {results.length === 0 ? (
          <div className="empty-state">
            <h3>No matching activities</h3>
            <p>Try clearing a filter or searching another Tripoli neighborhood.</p>
            <Button variant="outline" className="mt-4" onClick={() => setFilters(emptyFilters)}>
              Show all activities
            </Button>
          </div>
        ) : (
          <div className="activity-grid">
            {results.map((a) => (
              <ActivityCard key={a.id} activity={a} onSelect={setSelected} />
            ))}
          </div>
        )}
      </section>

      <section className="section soft-band">
        <div className="site-container">
          <p className="eyebrow section-eyebrow">Local spaces in Tripoli</p>
          <h2>Partner verification status</h2>
          <p className="section-subtitle mb-6">
            Spaces listed below are potential local venues being reviewed. No partnership is claimed as confirmed until verified by organizers.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.partners.map((p) => (
              <div key={p.id} className="tool-panel !p-4">
                <h3 className="font-bold text-sm">{p.name}</h3>
                <p className="activity-meta"><MapPin />{p.neighborhood}</p>
                <p className="text-xs font-medium text-muted-foreground mt-2">{p.verification_status}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ParticipationDialog item={selected} kind="activity" onClose={() => setSelected(null)} />
    </>
  );
}