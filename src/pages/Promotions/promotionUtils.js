// promotionUtils.js
// Shared logic for determining active promotions and calculating discounted prices.
// Used by both Productss.jsx (main menu) and Promotion.jsx (promotions page)
// so the "is this promo still active" logic only lives in one place.

/**
 * Checks whether a single promotion is currently active.
 * Adjust the field names below (`start_date`, `end_date`, `is_active`, `status`)
 * to match whatever your API actually returns — check one promotion object
 * from your network tab to confirm the exact keys.
 */
export const isPromotionActive = (promo, now = new Date()) => {
  if (!promo) return false;

  // Respect an explicit active/status flag if your API sends one
  if (promo.is_active === false || promo.status === "inactive") return false;

  const start = promo.start_date ? new Date(promo.start_date) : null;
  const end = promo.end_date ? new Date(promo.end_date) : null;

  if (start && now < start) return false;
  if (end && now > end) return false;

  return true;
};

/**
 * Returns the single best (highest discount) ACTIVE promotion from a list.
 * Returns null if there are no promotions, or none of them are active.
 */
export const getBestPromotion = (promotions = [], now = new Date()) => {
  if (!promotions || promotions.length === 0) return null;

  const activePromotions = promotions.filter((p) => isPromotionActive(p, now));
  if (activePromotions.length === 0) return null;

  // Don't mutate the original array — sort() mutates in place otherwise
  return [...activePromotions].sort(
    (a, b) => parseFloat(b.discount_value) - parseFloat(a.discount_value),
  )[0];
};

/**
 * Applies a promotion's discount to a price. Returns the original price
 * unchanged if there is no promotion.
 */
export const calculateDiscountedPrice = (price, promotion) => {
  if (!promotion) return price;
  const discountValue = parseFloat(promotion.discount_value || 0);

  if (promotion.type === "percentage") {
    return price * (1 - discountValue / 100);
  }
  return Math.max(0, price - discountValue);
};

/**
 * Convenience helper: does this product have at least one active promotion?
 * Useful for filtering a product list down to "currently on sale" items.
 */
export const hasActivePromotion = (food, now = new Date()) => {
  const promotions =
    food.promotions || food.promotion || food.product_promotions || [];
  return promotions.some((p) => isPromotionActive(p, now));
};
