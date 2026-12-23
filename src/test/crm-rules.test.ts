import { describe, expect, it } from "vitest";
import { addInterview, dashboardStats, seedDb, setOfferStatus } from "@/lib/crm-data";

describe("placement CRM rules", () => {
  it("adds a new interview round without changing earlier interview history", () => {
    const before = seedDb.interviews.filter((x) => x.referralId === "REF-2001");
    const next = addInterview(seedDb, {
      referralId: "REF-2001",
      date: "2027-01-05",
      time: "10:00",
      mode: "Online",
    });
    const after = next.interviews.filter((x) => x.referralId === "REF-2001");
    expect(after).toHaveLength(before.length + 1);
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.at(-1)).toMatchObject({ round: before.length + 1, result: "Pending" });
    expect(new Set(next.interviews.map((x) => x.id)).size).toBe(next.interviews.length);
  });

  it("lets one student hold separate referrals to several companies", () => {
    const refs = seedDb.referrals.filter((x) => x.studentId === "STU-1001");
    expect(new Set(refs.map((x) => x.vacancyId)).size).toBeGreaterThan(1);
  });

  it("marks the student as placed when an offer becomes Joined", () => {
    const next = setOfferStatus(seedDb, "OFF-404", "Joined");
    expect(dashboardStats(next).placed).toBe(dashboardStats(seedDb).placed);
    const withNew = setOfferStatus(
      { ...seedDb, offers: [...seedDb.offers, { ...seedDb.offers[0]!, id: "OFF-999", studentId: "STU-1002" }] },
      "OFF-999",
      "Joined",
    );
    expect(dashboardStats(withNew).placed).toBe(dashboardStats(seedDb).placed + 1);
  });
});
