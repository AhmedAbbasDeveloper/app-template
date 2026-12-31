import { describe, expect, it } from "vitest";
import { calculateReservationPrice } from "./pricing.ts";

describe("calculateReservationPrice", () => {
  it.each([
    { quantity: 2, subtotalCents: 8000, discountCents: 0, totalCents: 8000 },
    {
      quantity: 3,
      subtotalCents: 12000,
      discountCents: 1200,
      totalCents: 10800,
    },
    {
      quantity: 4,
      subtotalCents: 16000,
      discountCents: 1600,
      totalCents: 14400,
    },
  ])("prices $quantity places", ({ quantity, ...expected }) => {
    const price = calculateReservationPrice({ unitPriceCents: 4000, quantity });

    expect(price).toEqual(expected);
  });

  it("rounds a half-cent discount up once for the whole group", () => {
    const price = calculateReservationPrice({
      unitPriceCents: 105,
      quantity: 3,
    });

    expect(price).toEqual({
      subtotalCents: 315,
      discountCents: 32,
      totalCents: 283,
    });
  });

  it("allows free workshops", () => {
    const price = calculateReservationPrice({ unitPriceCents: 0, quantity: 3 });

    expect(price).toEqual({
      subtotalCents: 0,
      discountCents: 0,
      totalCents: 0,
    });
  });

  it.each([
    { unitPriceCents: -1, quantity: 1 },
    { unitPriceCents: 0.5, quantity: 2 },
    { unitPriceCents: 4000, quantity: 0 },
    { unitPriceCents: 4000, quantity: 1.5 },
    { unitPriceCents: Number.MAX_SAFE_INTEGER, quantity: 2 },
  ])("rejects $quantity places at $unitPriceCents cents each", (input) => {
    expect(() => calculateReservationPrice(input)).toThrow(RangeError);
  });
});
