import { z } from "zod";
import {
  calculateReservationPrice,
  type ReservationPrice,
} from "../domain/pricing.ts";

const inputSchema = z.strictObject({
  workshopId: z.string().trim().min(1),
  quantity: z.int().min(1).max(10),
});

export type QuoteReservationInput = z.infer<typeof inputSchema>;

export type Workshop = { unitPriceCents: number; remainingPlaces: number };

export type FindWorkshop = (
  workshopId: string,
) => Promise<Workshop | undefined>;

export type ReservationQuote = ReservationPrice & {
  quantity: number;
  available: boolean;
};

export type QuoteReservationResult =
  | { kind: "invalid-input" }
  | { kind: "workshop-not-found" }
  | { kind: "quoted"; quote: ReservationQuote };

export type QuoteReservation = (
  input: QuoteReservationInput,
) => Promise<QuoteReservationResult>;

type Dependencies = { findWorkshop: FindWorkshop };

export function createQuoteReservation({
  findWorkshop,
}: Dependencies): QuoteReservation {
  return async function quoteReservation(input) {
    const parsed = inputSchema.safeParse(input);
    if (!parsed.success) {
      return { kind: "invalid-input" };
    }

    const { workshopId, quantity } = parsed.data;
    const workshop = await findWorkshop(workshopId);
    if (workshop === undefined) {
      return { kind: "workshop-not-found" };
    }

    const { unitPriceCents, remainingPlaces } = workshop;
    if (!Number.isSafeInteger(remainingPlaces) || remainingPlaces < 0) {
      throw new RangeError("Remaining places must be a non-negative integer.");
    }

    const price = calculateReservationPrice({ unitPriceCents, quantity });
    return {
      kind: "quoted",
      quote: { quantity, ...price, available: remainingPlaces >= quantity },
    };
  };
}
