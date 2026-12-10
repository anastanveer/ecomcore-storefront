import { describe, expect, it } from "vitest";
import { confirmedTestAmount } from "@/lib/checkout-result";
const paid = {
  livemode: false,
  status: "complete" as const,
  payment_status: "paid" as const,
  currency: "usd",
  amount_total: 4400,
  metadata: { assignment: "ecomcore-demo" },
};
describe("payment result confirmation", () => {
  it("accepts a completed paid test session marked for this assignment", () => {
    expect(confirmedTestAmount(paid)).toBe(4400);
  });
  it("does not confirm live, open, unpaid, foreign or unmarked sessions", () => {
    expect(confirmedTestAmount({ ...paid, livemode: true })).toBeNull();
    expect(confirmedTestAmount({ ...paid, status: "open" })).toBeNull();
    expect(
      confirmedTestAmount({ ...paid, payment_status: "unpaid" }),
    ).toBeNull();
    expect(confirmedTestAmount({ ...paid, currency: "eur" })).toBeNull();
    expect(confirmedTestAmount({ ...paid, metadata: null })).toBeNull();
    expect(confirmedTestAmount({ ...paid, amount_total: null })).toBeNull();
    expect(confirmedTestAmount({ ...paid, amount_total: -1 })).toBeNull();
  });
});
