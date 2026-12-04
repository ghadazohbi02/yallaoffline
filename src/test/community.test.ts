import { describe, expect, it } from "vitest";
import { availability, eligible, emptyFilters, filterActivities, priceLabel, type Activity } from "@/lib/community";

function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Pottery Workshop",
    category: "Pottery",
    group_name: "CREATE",
    description: "Clay basics in Mina.",
    neighborhood: "Mina",
    partner_id: null,
    location_id: null,
    image_key: "pottery",
    image_url: null,
    price_amount: null,
    currency: "USD",
    price_type: "per person",
    price_includes: "Contact to confirm",
    price_verification_status: "Information Needed",
    price_verified_at: null,
    duration_minutes: 90,
    min_age: 14,
    max_age: 18,
    starts_at: null,
    capacity: null,
    confirmed_count: 0,
    status: "Awaiting Confirmation",
    supervision: "Supervised",
    published: true,
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("Yalla Offline domain rules", () => {
  it("allows only ages 14 to 18", () => {
    expect(eligible(13)).toBe(false);
    expect(eligible(14)).toBe(true);
    expect(eligible(18)).toBe(true);
    expect(eligible(19)).toBe(false);
  });

  it("displays truthful price labels", () => {
    expect(priceLabel({ price_amount: null })).toBe("Contact to confirm price");
    expect(priceLabel({ price_amount: 0 })).toBe("Free");
    expect(priceLabel({ price_amount: 8, currency: "USD" })).toBe("$8");
  });

  it("computes availability truthfully", () => {
    expect(availability({ capacity: null, confirmed_count: 0, status: "Awaiting Confirmation" })).toBe("Awaiting Confirmation");
    expect(availability({ capacity: 12, confirmed_count: 4, status: "Available" })).toBe("Available");
    expect(availability({ capacity: 12, confirmed_count: 10, status: "Available" })).toBe("Almost Full");
    expect(availability({ capacity: 12, confirmed_count: 12, status: "Available" })).toBe("Fully Booked");
  });

  it("filters activities by combined search, neighborhood, category, and price", () => {
    const list = [
      makeActivity({ id: "1", title: "Pottery Workshop", neighborhood: "Mina", price_amount: null }),
      makeActivity({ id: "2", title: "Board Games", category: "Social Activities", neighborhood: "Tripoli", price_amount: 0 }),
    ];
    const filtered = filterActivities(list, { ...emptyFilters, search: "pottery", location: "Mina", price: "Contact to confirm" });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.title).toBe("Pottery Workshop");
  });
});