import { describe, expect, it, vi } from "vitest";
import { createQuoteReservation, type FindWorkshop } from "../index.ts";

describe("quoteReservation", () => {
  it("quotes the requested workshop when the group fills the last places", async () => {
    const findWorkshop = vi
      .fn<FindWorkshop>()
      .mockResolvedValue({ unitPriceCents: 4000, remainingPlaces: 3 });
    const quoteReservation = createQuoteReservation({ findWorkshop });

    const result = await quoteReservation({
      workshopId: "pottery",
      quantity: 3,
    });

    expect(findWorkshop).toHaveBeenCalledExactlyOnceWith("pottery");
    expect(result).toEqual({
      kind: "quoted",
      quote: {
        quantity: 3,
        subtotalCents: 12000,
        discountCents: 1200,
        totalCents: 10800,
        available: true,
      },
    });
  });

  it.each([
    { remainingPlaces: 0, available: false },
    { remainingPlaces: 1, available: false },
    { remainingPlaces: 3, available: true },
  ])(
    "quotes two places with $remainingPlaces remaining",
    async ({ remainingPlaces, available }) => {
      const quoteReservation = createQuoteReservation({
        findWorkshop: () =>
          Promise.resolve({ unitPriceCents: 2500, remainingPlaces }),
      });

      const result = await quoteReservation({
        workshopId: "watercolor",
        quantity: 2,
      });

      expect(result).toEqual({
        kind: "quoted",
        quote: {
          quantity: 2,
          subtotalCents: 5000,
          discountCents: 0,
          totalCents: 5000,
          available,
        },
      });
    },
  );

  it.each([
    { workshopId: " ", quantity: 1 },
    { workshopId: "cooking", quantity: 0 },
    { workshopId: "cooking", quantity: 1.5 },
    { workshopId: "cooking", quantity: 11 },
    { workshopId: "cooking", quantity: 2, unitPriceCents: 0 },
  ])(
    "rejects invalid input before looking up a workshop: %o",
    async (input) => {
      const findWorkshop = vi.fn<FindWorkshop>();
      const quoteReservation = createQuoteReservation({ findWorkshop });

      expect(await quoteReservation(input)).toEqual({ kind: "invalid-input" });
      expect(findWorkshop).not.toHaveBeenCalled();
    },
  );

  it("distinguishes a missing workshop from a sold-out workshop", async () => {
    const quoteReservation = createQuoteReservation({
      findWorkshop: () => Promise.resolve(undefined),
    });

    const result = await quoteReservation({
      workshopId: "missing",
      quantity: 1,
    });

    expect(result).toEqual({ kind: "workshop-not-found" });
  });

  it("reads current availability for each quote without holding places", async () => {
    const findWorkshop = vi
      .fn<FindWorkshop>()
      .mockResolvedValueOnce({ unitPriceCents: 0, remainingPlaces: 10 })
      .mockResolvedValueOnce({ unitPriceCents: 0, remainingPlaces: 9 });
    const quoteReservation = createQuoteReservation({ findWorkshop });
    const input = { workshopId: "cooking", quantity: 10 };

    expect(await quoteReservation(input)).toMatchObject({
      kind: "quoted",
      quote: { available: true, totalCents: 0 },
    });
    expect(await quoteReservation(input)).toMatchObject({
      kind: "quoted",
      quote: { available: false, totalCents: 0 },
    });
  });

  it("rejects invalid availability instead of reporting a sold-out workshop", async () => {
    const quoteReservation = createQuoteReservation({
      findWorkshop: () =>
        Promise.resolve({ unitPriceCents: 100, remainingPlaces: -1 }),
    });
    await expect(
      quoteReservation({ workshopId: "pottery", quantity: 1 }),
    ).rejects.toThrow(RangeError);
  });

  it("propagates an unexpected lookup failure", async () => {
    const failure = new Error("Workshop lookup failed");
    const quoteReservation = createQuoteReservation({
      findWorkshop: () => Promise.reject(failure),
    });

    await expect(
      quoteReservation({ workshopId: "pottery", quantity: 1 }),
    ).rejects.toBe(failure);
  });
});
