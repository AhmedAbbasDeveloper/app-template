type ReservationPriceInput = { unitPriceCents: number; quantity: number };

export type ReservationPrice = {
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
};

export function calculateReservationPrice({
  unitPriceCents,
  quantity,
}: ReservationPriceInput): ReservationPrice {
  if (!Number.isSafeInteger(unitPriceCents) || unitPriceCents < 0) {
    throw new RangeError("Unit price must be a non-negative integer in cents.");
  }
  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new RangeError("Quantity must be a positive integer.");
  }

  const subtotalCents = unitPriceCents * quantity;
  if (!Number.isSafeInteger(subtotalCents)) {
    throw new RangeError("Subtotal exceeds the safe integer range.");
  }

  const discountCents = quantity >= 3 ? Math.round(subtotalCents / 10) : 0;
  return {
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}
