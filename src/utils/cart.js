// Simple localStorage-backed cart — no backend required.
// Cart shape: array of { key, product_id, variant_id, name, image, price, qty }
// "key" uniquely identifies a line item (product + variant combo) so the
// same product in two different sizes shows as two separate cart rows.

const CART_KEY = "cart";

const readCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to read cart from localStorage", err);
    return [];
  }
};

const writeCart = (items) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("cart-changed"));
  } catch (err) {
    console.error("Failed to save cart to localStorage", err);
  }
};

const makeKey = (productId, variantId) =>
  variantId != null ? `${productId}:${variantId}` : `${productId}`;

export const getCart = () => readCart();

export const getCartCount = () =>
  readCart().reduce((sum, item) => sum + (item.qty || 0), 0);

export const getCartTotal = () =>
  readCart().reduce(
    (sum, item) => sum + (item.qty || 0) * (item.price || 0),
    0,
  );

export const addToCart = ({
  productId,
  variantId = null,
  name,
  image,
  price,
  qty = 1,
}) => {
  const items = readCart();
  const key = makeKey(productId, variantId);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    existing.qty += qty;
  } else {
    items.push({
      key,
      product_id: productId,
      variant_id: variantId,
      name,
      image,
      price,
      qty,
    });
  }

  writeCart(items);
  return items;
};

export const updateCartQty = (key, qty) => {
  let items = readCart();
  if (qty <= 0) {
    items = items.filter((item) => item.key !== key);
  } else {
    items = items.map((item) => (item.key === key ? { ...item, qty } : item));
  }
  writeCart(items);
  return items;
};

export const removeFromCart = (key) => {
  const items = readCart().filter((item) => item.key !== key);
  writeCart(items);
  return items;
};

export const clearCart = () => {
  writeCart([]);
};
