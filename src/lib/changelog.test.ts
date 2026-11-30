import { describe, it, expect } from "vitest";
import changelog from "@/data/changelog.json";

describe("changelog data integrity (FR-3.7)", () => {
  // TC-67: Changelog entries remain intact and structured for the Explore / Dashboard page
  it("contains valid release entries with version, date, title, improvements, and fixes (TC-67)", () => {
    expect(Array.isArray(changelog)).toBe(true);
    expect(changelog.length).toBeGreaterThan(0);

    for (const entry of changelog) {
      expect(typeof entry.version).toBe("string");
      expect(entry.version.length).toBeGreaterThan(0);
      expect(typeof entry.date).toBe("string");
      expect(entry.date.length).toBeGreaterThan(0);
      expect(typeof entry.title).toBe("string");
      expect(Array.isArray(entry.improvements)).toBe(true);
      expect(Array.isArray(entry.fixes)).toBe(true);
    }
  });
});
