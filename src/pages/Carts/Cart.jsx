import { memo, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaTrash, FaShoppingBag, FaArrowLeft } from "react-icons/fa";
import {
  getCart,
  updateCartQty,
  removeFromCart,
  clearCart,
} from "../../utils/cart";
import "./Cart.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

const Cart = () => {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  const loadCart = () => setItems(getCart());

  useEffect(() => {
    loadCart();
    // Keep in sync if the cart changes elsewhere (another tab, or a
    // product card's "Add to Cart" button while this page is open).
    window.addEventListener("cart-changed", loadCart);
    window.addEventListener("storage", loadCart);
    return () => {
      window.removeEventListener("cart-changed", loadCart);
      window.removeEventListener("storage", loadCart);
    };
  }, []);

  const handleQtyChange = (key, delta) => {
    const current = items.find((i) => i.key === key);
    if (!current) return;
    updateCartQty(key, current.qty + delta);
    // updateCartQty dispatches "cart-changed", which triggers loadCart via
    // the listener above — but update local state immediately too so the
    // stepper feels instant rather than waiting on the event loop.
    loadCart();
  };

  const handleRemove = (key) => {
    removeFromCart(key);
    loadCart();
  };

  const handleClear = () => {
    if (!window.confirm("Remove all items from your cart?")) return;
    clearCart();
    loadCart();
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.qty * (item.price || 0),
    0,
  );

  if (items.length === 0) {
    return (
      <div className="cart-page cart-empty">
        <FaShoppingBag className="cart-empty-icon" />
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/product" className="cart-continue-btn">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h2>My Cart</h2>
        <button className="cart-clear-btn" onClick={handleClear}>
          Clear cart
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div className="cart-item" key={item.key}>
              <img
                src={resolveImageSrc(item.image)}
                alt={item.name}
                onError={(e) => {
                  if (e.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
              />

              <div className="cart-item-info">
                <h4>{item.name}</h4>
                <p className="cart-item-price">
                  ${Number(item.price).toFixed(2)} each
                </p>
              </div>

              <div className="cart-item-qty">
                <button onClick={() => handleQtyChange(item.key, -1)}>−</button>
                <span>{item.qty}</span>
                <button onClick={() => handleQtyChange(item.key, 1)}>+</button>
              </div>

              <div className="cart-item-subtotal">
                ${(item.qty * item.price).toFixed(2)}
              </div>

              <button
                className="cart-item-remove"
                onClick={() => handleRemove(item.key)}
                title="Remove item"
              >
                <FaTrash />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="cart-summary-row cart-summary-total">
            <span>Total</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <button 
            className="cart-checkout-btn"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout
          </button>
          <Link to="/product" className="cart-continue-link">
            <FaArrowLeft /> Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default memo(Cart);
