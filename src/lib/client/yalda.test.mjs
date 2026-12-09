import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  findAzar30Gregorian,
  getYaldaWindow,
  getYaldaPhase,
  getYaldaRemaining,
  isYaldaSeason,
  getYaldaStorageKey,
  resolveYaldaEnabled,
  resolveYaldaGreeting,
  pickDailyHafezIndex,
  formatHafezShareText,
  YALDA_COPY,
} from "./yalda.ts";

const at = (iso) => Date.parse(iso);

describe("findAzar30Gregorian & getYaldaWindow", () => {
  it("resolves 1405 Azar 30 to 2026-12-21 18:00 Tehran (14:30 UTC)", () => {
    assert.equal(findAzar30Gregorian(1405), "2026-12-21");
    const w = getYaldaWindow(at("2026-12-01T12:00:00+03:30"));
    assert.equal(w.jalaliYear, 1405);
    assert.equal(w.gregorianDate, "2026-12-21");
    assert.equal(new Date(w.startMs).toISOString(), "2026-12-21T14:30:00.000Z");
    assert.equal(new Date(w.endMs).toISOString(), "2026-12-22T02:30:00.000Z");
  });

  it("rolls to next Jalali year (1406) after the 24h post-Yalda window", () => {
    const w = getYaldaWindow(at("2027-01-15T12:00:00+03:30"));
    assert.equal(w.jalaliYear, 1406);
    assert.equal(w.gregorianDate, "2027-12-21");
  });

  it("handles leap Jalali year (1403 -> 2024-12-20)", () => {
    assert.equal(findAzar30Gregorian(1403), "2024-12-20");
  });

  it("keeps current year window during the 24h after-Yalda grace period", () => {
    const w = getYaldaWindow(at("2026-12-22T18:00:00+03:30"));
    assert.equal(w.jalaliYear, 1405);
  });
});

describe("getYaldaPhase & getYaldaRemaining", () => {
  it("identifies before, night, and after accurately", () => {
    assert.equal(getYaldaPhase(at("2026-12-21T17:59:59+03:30")), "before");
    assert.equal(getYaldaPhase(at("2026-12-21T19:00:00+03:30")), "night");
    assert.equal(getYaldaPhase(at("2026-12-21T23:00:00+03:30")), "night");
    assert.equal(getYaldaPhase(at("2026-12-22T05:59:59+03:30")), "night");
    assert.equal(getYaldaPhase(at("2026-12-22T06:00:01+03:30")), "after");
  });

  it("clamps remaining time to zeros during Yalda night", () => {
    const rem = getYaldaRemaining(at("2026-12-21T22:00:00+03:30"));
    assert.deepEqual(rem, { totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it("computes remaining days/hours/minutes before Yalda", () => {
    const rem = getYaldaRemaining(at("2026-12-19T15:30:00+03:30"));
    assert.equal(rem.days, 2);
    assert.equal(rem.hours, 2);
    assert.equal(rem.minutes, 30);
    assert.equal(rem.seconds, 0);
  });
});

describe("isYaldaSeason & getYaldaStorageKey", () => {
  it("is false in mid-year (June) and true within 14 days before Yalda", () => {
    assert.equal(isYaldaSeason(at("2026-06-15T12:00:00+03:30")), false);
    assert.equal(isYaldaSeason(at("2026-12-06T12:00:00+03:30")), false);
    assert.equal(isYaldaSeason(at("2026-12-08T12:00:00+03:30")), true);
    assert.equal(isYaldaSeason(at("2026-12-21T22:00:00+03:30")), true);
    assert.equal(isYaldaSeason(at("2026-12-22T18:00:00+03:30")), true);
    assert.equal(isYaldaSeason(at("2026-12-25T12:00:00+03:30")), false);
  });

  it("scopes localStorage key to the Jalali year", () => {
    assert.equal(getYaldaStorageKey(at("2026-12-10T12:00:00+03:30")), "yadvare-yalda-theme-1405");
    assert.equal(getYaldaStorageKey(at("2027-12-10T12:00:00+03:30")), "yadvare-yalda-theme-1406");
  });
});

describe("resolveYaldaEnabled", () => {
  it("admin off always wins over user override and season", () => {
    assert.equal(
      resolveYaldaEnabled({ adminMode: "off", allowUserToggle: true, userOverride: true, inSeason: true }),
      false
    );
  });

  it("respects user override when allowUserToggle is true", () => {
    assert.equal(
      resolveYaldaEnabled({ adminMode: "on", allowUserToggle: true, userOverride: false, inSeason: true }),
      false
    );
    assert.equal(
      resolveYaldaEnabled({ adminMode: "auto", allowUserToggle: true, userOverride: true, inSeason: false }),
      true
    );
  });

  it("ignores user override when allowUserToggle is false", () => {
    assert.equal(
      resolveYaldaEnabled({ adminMode: "on", allowUserToggle: false, userOverride: false, inSeason: false }),
      true
    );
    assert.equal(
      resolveYaldaEnabled({ adminMode: "auto", allowUserToggle: false, userOverride: false, inSeason: true }),
      true
    );
  });

  it("falls back to inSeason when adminMode is auto and no override", () => {
    assert.equal(
      resolveYaldaEnabled({ adminMode: "auto", allowUserToggle: true, userOverride: null, inSeason: true }),
      true
    );
    assert.equal(
      resolveYaldaEnabled({ adminMode: "auto", allowUserToggle: true, userOverride: null, inSeason: false }),
      false
    );
  });
});

describe("YALDA_COPY & resolveYaldaGreeting", () => {
  it("falls back to memorial-toned default when admin greeting is blank", () => {
    assert.equal(resolveYaldaGreeting(undefined), YALDA_COPY.nightGreetingDefault);
    assert.equal(resolveYaldaGreeting("   "), YALDA_COPY.nightGreetingDefault);
  });

  it("uses trimmed admin override when provided", () => {
    assert.equal(resolveYaldaGreeting("  یلدای شهدا مبارک  "), "یلدای شهدا مبارک");
  });
});

describe("pickDailyHafezIndex & formatHafezShareText", () => {
  it("is deterministic for the same date and device", () => {
    const a = pickDailyHafezIndex("2026-12-21", "v-abc-123", 36);
    const b = pickDailyHafezIndex("2026-12-21", "v-abc-123", 36);
    assert.equal(a, b);
    assert.ok(a >= 0 && a < 36);
  });

  it("formats share text with yar76.ir attribution", () => {
    const text = formatHafezShareText(["مصرع اول", "مصرع دوم"]);
    assert.equal(text, "فال یلدای من در یادواره شهدا: «مصرع اول / مصرع دوم» — yar76.ir");
  });
});
