import { afterEach, describe, expect, it, vi } from "vitest";
import { SPORT_LABELS, events, formatDate, formatDateShort, getAllYears, getEventBySlug, getUpcomingEvents } from "./data";
import { googleCalendarUrl } from "./googleCalendar";
import { SITE_URL, eventJsonLd } from "./eventJsonLd";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const ev = (o: Partial<(typeof events)[number]> = {}) => ({ ...events[0], ...o });

describe("dataset integrity", () => {
  it("slugs and ids are unique", () => {
    expect(new Set(events.map((e) => e.slug)).size).toBe(events.length);
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
  });
  it.each(events.map((e) => [e.slug, e] as const))("%s has valid dates and fields", (_s, e) => {
    expect(e.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(e.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(e.endDate >= e.startDate).toBe(true);
    expect(Number.isNaN(Date.parse(e.startDate))).toBe(false);
    expect(SPORT_LABELS[e.sport]).toBeTruthy();
    expect(e.title.trim()).not.toBe("");
    expect(e.slug).toMatch(/^[a-z0-9-]+$/);
  });
  it("getEventBySlug finds events and returns undefined otherwise", () => {
    expect(getEventBySlug(events[0].slug)?.id).toBe(events[0].id);
    expect(getEventBySlug("nope")).toBeUndefined();
  });
  it("years are sorted numerically", () => {
    const y = getAllYears();
    expect(y).toEqual([...y].sort((a, b) => a - b));
  });
});

describe("getUpcomingEvents", () => {
  afterEach(() => vi.useRealTimers());
  it("uses the WIB calendar day, not UTC", () => {
    const first = [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
    // 18:00 UTC on the day before = 01:00 WIB on the event day: the event is "today" in WIB, so still upcoming.
    const d = new Date(`${first.startDate}T00:00:00Z`);
    vi.useFakeTimers().setSystemTime(new Date(d.getTime() - 6 * 3600000));
    expect(getUpcomingEvents().some((e) => e.id === first.id)).toBe(true);
  });
  it("drops events whose start date is before today (WIB)", () => {
    const first = [...events].sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
    // 01:00 WIB on the day after the first event start
    const t = Date.parse(`${first.startDate}T00:00:00Z`) + 86400000 - 7 * 3600000 + 3600000;
    vi.useFakeTimers().setSystemTime(new Date(t));
    expect(getUpcomingEvents().some((e) => e.id === first.id)).toBe(false);
  });
  it("is sorted ascending", () => {
    vi.useFakeTimers().setSystemTime(new Date("2000-01-01T00:00:00Z"));
    const r = getUpcomingEvents();
    expect(r).toHaveLength(events.length);
    for (let i = 1; i < r.length; i++) expect(r[i - 1].startDate <= r[i].startDate).toBe(true);
  });
});

describe("date labels", () => {
  it("do not shift across timezones (date-only strings are UTC)", () => {
    expect(formatDate("2026-03-01")).toMatch(/^1 Maret 2026$/);
    expect(formatDateShort("2026-03-01")).toMatch(/^1 Mar/);
  });
});

describe("googleCalendarUrl", () => {
  const url = (e: ReturnType<typeof ev>) => new URL(googleCalendarUrl(e));
  it("end date is exclusive (end + 1 day), including month and year rollover", () => {
    expect(url(ev({ startDate: "2026-01-30", endDate: "2026-01-31" })).searchParams.get("dates")).toBe("20260130/20260201");
    expect(url(ev({ startDate: "2026-12-30", endDate: "2026-12-31" })).searchParams.get("dates")).toBe("20261230/20270101");
    expect(url(ev({ startDate: "2028-02-28", endDate: "2028-02-28" })).searchParams.get("dates")).toBe("20280228/20280229");
  });
  it("does not depend on the runtime timezone around DST changes", () => {
    const old = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(url(ev({ startDate: "2025-03-09", endDate: "2025-03-09" })).searchParams.get("dates")).toBe("20250309/20250310");
    } finally { process.env.TZ = old; }
  });
  it("uses the event's own country in the location, not a hardcoded one", () => {
    expect(url(ev({ venue: "Tokyo Dome", city: "Tokyo", country: "Jepang" })).searchParams.get("location")).toBe("Tokyo Dome, Tokyo, Jepang");
    expect(url(ev({ venue: "GBK", city: "Jakarta", country: "Indonesia" })).searchParams.get("location")).toBe("GBK, Jakarta, Indonesia");
    expect(url(ev({ venue: "TBA", city: "TBD", country: "TBD" })).searchParams.get("location")).toBe("TBA, TBD");
  });
  it("encodes special characters in title and description", () => {
    const u = url(ev({ title: "A & B #1", description: "x=y?z" }));
    expect(u.searchParams.get("text")).toBe("A & B #1");
    expect(u.searchParams.get("details")).toBe("x=y?z");
  });
});

describe("eventJsonLd", () => {
  it("parses an Indonesian price range into an AggregateOffer", () => {
    const o = eventJsonLd(ev({ priceRange: "Rp 150.000 - Rp 2.000.000" })).offers as Json;
    expect(o).toMatchObject({ "@type": "AggregateOffer", priceCurrency: "IDR", lowPrice: 150000, highPrice: 2000000 });
  });
  it("falls back to a single Offer when the range is missing or unparsable", () => {
    for (const priceRange of [undefined, "Gratis", "Rp 0 - Rp 0", "Rp 500.000 - Rp 100.000"]) {
      const o = eventJsonLd(ev({ priceRange })).offers as Json;
      expect(o["@type"], String(priceRange)).toBe("Offer");
      expect(o.priceCurrency).toBe("IDR");
    }
  });
  it("never claims a ticket on-sale date it does not have", () => {
    for (const e of events) expect(JSON.stringify(eventJsonLd(e).offers)).not.toContain("validFrom");
  });
  it("offer url falls back to the event page", () => {
    expect((eventJsonLd(ev({ ticketUrl: undefined, slug: "abc" })).offers as Json).url).toBe(`${SITE_URL}/events/abc`);
    expect((eventJsonLd(ev({ ticketUrl: "https://t.example/x" })).offers as Json).url).toBe("https://t.example/x");
  });
  it("maps ISO country codes and omits unknown ones", () => {
    const code = (country: string) => (eventJsonLd(ev({ country })).location.address as Json).addressCountry;
    expect(code("Indonesia")).toBe("ID");
    expect(code("Jepang")).toBe("JP");
    expect(code("TBD")).toBeUndefined();
    expect(code("USA/Meksiko/Kanada")).toBeUndefined();
  });
  it("status mapping and availability", () => {
    expect(eventJsonLd(ev({ status: "tentative" })).eventStatus).toMatch(/Postponed/);
    expect(eventJsonLd(ev({ status: "confirmed" })).eventStatus).toMatch(/Scheduled/);
    expect((eventJsonLd(ev({ status: "completed" })).offers as Json).availability).toMatch(/SoldOut/);
  });
  it("every event produces all fields Google requires", () => {
    for (const e of events) {
      const j = eventJsonLd(e) as Json;
      for (const k of ["name", "startDate", "location", "performer", "offers", "image"]) expect(j[k], `${e.slug}.${k}`).toBeTruthy();
      expect(j.performer.name).toBeTruthy();
      expect(j.location.address.addressLocality).toBeTruthy();
    }
  });
});
