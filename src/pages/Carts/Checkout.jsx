import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaArrowLeft, FaTicketAlt, FaMapMarkerAlt, FaPhoneAlt, FaCreditCard, FaSpinner, FaCheckCircle, FaQrcode, FaTimes } from "react-icons/fa";
import Api from "../../services/Api";
import { getCart, clearCart } from "../../utils/cart";
import "./Checkout.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

// Simulated high-fidelity QR Code representation
const MockQR = ({ type }) => {
  const isAba = type === "aba";
  const mainColor = isAba ? "#0a566c" : "#e63946";
  const logoText = isAba ? "ABA" : "KHQR";

  return (
    <div className="mock-qr-wrapper">
      <svg className="mock-qr-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        {/* Corner Squares (Position Detection Patterns) */}
        <rect x="5" y="5" width="22" height="22" fill={mainColor} rx="3" />
        <rect x="9" y="9" width="14" height="14" fill="#ffffff" rx="1.5" />
        <rect x="12" y="12" width="8" height="8" fill={mainColor} rx="1" />

        <rect x="73" y="5" width="22" height="22" fill={mainColor} rx="3" />
        <rect x="77" y="9" width="14" height="14" fill="#ffffff" rx="1.5" />
        <rect x="80" y="12" width="8" height="8" fill={mainColor} rx="1" />

        <rect x="5" y="73" width="22" height="22" fill={mainColor} rx="3" />
        <rect x="9" y="77" width="14" height="14" fill="#ffffff" rx="1.5" />
        <rect x="12" y="80" width="8" height="8" fill={mainColor} rx="1" />

        {/* Simulated QR Code dot Matrix pixels */}
        <g fill="#333333">
          <rect x="32" y="5" width="4" height="4" rx="1" />
          <rect x="40" y="5" width="8" height="4" rx="1" />
          <rect x="52" y="5" width="4" height="4" rx="1" />
          <rect x="60" y="5" width="8" height="4" rx="1" />
          
          <rect x="32" y="13" width="12" height="4" rx="1" />
          <rect x="48" y="13" width="4" height="8" rx="1" />
          <rect x="56" y="13" width="12" height="4" rx="1" />

          <rect x="32" y="21" width="4" height="4" rx="1" />
          <rect x="40" y="21" width="4" height="8" rx="1" />
          <rect x="64" y="21" width="4" height="4" rx="1" />

          <rect x="5" y="32" width="12" height="4" rx="1" />
          <rect x="21" y="32" width="4" height="4" rx="1" />
          <rect x="29" y="32" width="8" height="4" rx="1" />
          <rect x="41" y="32" width="12" height="4" rx="1" />
          <rect x="57" y="32" width="4" height="4" rx="1" />
          <rect x="65" y="32" width="12" height="4" rx="1" />
          <rect x="81" y="32" width="14" height="4" rx="1" />

          <rect x="5" y="40" width="4" height="8" rx="1" />
          <rect x="13" y="40" width="8" height="4" rx="1" />
          <rect x="25" y="40" width="4" height="4" rx="1" />
          <rect x="33" y="40" width="12" height="4" rx="1" />
          <rect x="49" y="40" width="4" height="12" rx="1" />
          <rect x="57" y="40" width="16" height="4" rx="1" />
          <rect x="77" y="40" width="4" height="8" rx="1" />
          <rect x="85" y="40" width="8" height="4" rx="1" />

          <rect x="13" y="48" width="4" height="12" rx="1" />
          <rect x="21" y="48" width="8" height="4" rx="1" />
          <rect x="37" y="48" width="8" height="4" rx="1" />
          <rect x="57" y="48" width="8" height="4" rx="1" />
          <rect x="69" y="48" width="4" height="4" rx="1" />
          <rect x="77" y="48" width="12" height="4" rx="1" />

          <rect x="29" y="56" width="16" height="4" rx="1" />
          <rect x="49" y="56" width="4" height="8" rx="1" />
          <rect x="57" y="56" width="12" height="4" rx="1" />
          <rect x="73" y="56" width="8" height="4" rx="1" />
          <rect x="85" y="56" width="4" height="12" rx="1" />

          <rect x="5" y="65" width="12" height="4" rx="1" />
          <rect x="21" y="65" width="4" height="4" rx="1" />
          <rect x="29" y="65" width="8" height="4" rx="1" />
          <rect x="41" y="65" width="4" height="12" rx="1" />
          <rect x="49" y="65" width="16" height="4" rx="1" />
          <rect x="69" y="65" width="4" height="4" rx="1" />
          <rect x="77" y="65" width="4" height="12" rx="1" />

          <rect x="33" y="73" width="8" height="4" rx="1" />
          <rect x="49" y="73" width="4" height="8" rx="1" />
          <rect x="57" y="73" width="12" height="4" rx="1" />
          <rect x="85" y="73" width="8" height="4" rx="1" />

          <rect x="33" y="81" width="16" height="4" rx="1" />
          <rect x="53" y="81" width="4" height="12" rx="1" />
          <rect x="61" y="81" width="8" height="4" rx="1" />
          <rect x="73" y="81" width="8" height="4" rx="1" />

          <rect x="33" y="89" width="4" height="4" rx="1" />
          <rect x="41" y="89" width="8" height="4" rx="1" />
          <rect x="61" y="89" width="4" height="4" rx="1" />
          <rect x="69" y="89" width="16" height="4" rx="1" />
        </g>

        {/* Center Logo Area */}
        <rect x="36" y="36" width="28" height="28" fill="#ffffff" rx="5" stroke={mainColor} strokeWidth="1.5" />
        <text x="50" y="52" fill={mainColor} fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="Inter, sans-serif">
          {logoText}
        </text>
      </svg>
    </div>
  );
};

const Checkout = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  
  const [loadingUser, setLoadingUser] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);

  // QR Modal States
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrTimer, setQrTimer] = useState(300);
  const [qrImageUrl, setQrImageUrl] = useState("");
  const [activeOrderId, setActiveOrderId] = useState(null);

  // Load cart and check authentication
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/customer/login");
      return;
    }

    const items = getCart();
    if (items.length === 0) {
      navigate("/cart");
      return;
    }
    setCartItems(items);

    const fetchUserProfile = async () => {
      try {
        const res = await Api.get("/user");
        const userData = res.data?.data || res.data;
        setUser(userData);
        if (userData.address) setAddress(userData.address);
        if (userData.phone_number) setPhone(userData.phone_number);
      } catch (err) {
        console.error("Failed to load user profile", err);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  // QR Countdown timer effect
  useEffect(() => {
    let interval = null;
    if (showQRModal && qrTimer > 0) {
      interval = setInterval(() => {
        setQrTimer((prev) => prev - 1);
      }, 1000);
    } else if (qrTimer === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [showQRModal, qrTimer]);

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Poll payment status check from backend
  useEffect(() => {
    let interval = null;
    if (showQRModal && activeOrderId) {
      const checkStatus = async () => {
        try {
          const statusRes = await Api.get(`/payment/status/${activeOrderId}`);
          if (statusRes.data.success && statusRes.data.status === "completed") {
            clearInterval(interval);
            alert("Scan payment is successful!");
            clearCart();
            setOrderSuccess(true);
            setShowQRModal(false);
            setTimeout(() => {
              navigate("/customer/orders");
            }, 3000);
          }
        } catch (err) {
          console.error("Polling check status failed", err);
        }
      };

      interval = setInterval(checkStatus, 5000); // 5 seconds
    }
    return () => clearInterval(interval);
  }, [showQRModal, activeOrderId, navigate]);

  const handleManualConfirm = async () => {
    if (!activeOrderId) return;
    setSubmitting(true);
    try {
      const statusRes = await Api.get(`/payment/status/${activeOrderId}?verify=1`);
      if (statusRes.data.success && statusRes.data.status === "completed") {
        alert("Scan payment is successful!");
        clearCart();
        setOrderSuccess(true);
        setShowQRModal(false);
        setTimeout(() => {
          navigate("/customer/orders");
        }, 3000);
      } else {
        alert("Payment not detected yet. Please scan the QR code and complete the transaction in your banking app.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.qty * item.price, 0);
  
  const deliveryFee = 0;

  // Coupon discount calculation
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      discountAmount = (subtotal * appliedCoupon.discount_value) / 100;
    } else {
      discountAmount = appliedCoupon.discount_value;
    }
    if (discountAmount > subtotal) {
      discountAmount = subtotal;
    }
  }

  const total = subtotal - discountAmount + deliveryFee;
  // Convert rate for KHR (Riels): 1 USD = 4100 KHR
  const totalRiels = Math.round(total * 4100);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponError("");
    setCouponSuccess("");
    try {
      const res = await Api.post("/coupons/validate", {
        code: couponCode.trim(),
        subtotal: subtotal
      });
      if (res.data.success) {
        setAppliedCoupon(res.data.data);
        setCouponSuccess(`Coupon "${res.data.data.code}" applied successfully! Saved $${Number(res.data.data.discount_amount).toFixed(2)}`);
      }
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || "Invalid coupon code.");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponSuccess("");
    setCouponError("");
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!address.trim()) {
      setValidationError("Delivery address is required.");
      return;
    }
    if (!phone.trim()) {
      setValidationError("Phone number is required.");
      return;
    }

    submitOrderToBackend();
  };

  const submitOrderToBackend = async () => {
    setSubmitting(true);
    setValidationError("");

    const itemsPayload = cartItems.map(item => {
      const parts = item.key.split(":");
      return {
        product_id: parseInt(parts[0]),
        variant_id: parts[1] ? parseInt(parts[1]) : null,
        qty: item.qty,
        price: item.price
      };
    });

    try {
      const res = await Api.post("/orders", {
        address: address.trim(),
        phone_number: phone.trim(),
        payment_method: paymentMethod,
        coupon_code: appliedCoupon ? appliedCoupon.code : null,
        items: itemsPayload
      });

      if (res.data.success) {
        const orderData = res.data.data;

        // If Bakong payment is selected, call initiation endpoint to fetch real KHQR
        if (paymentMethod === "bakong") {
          try {
            const payRes = await Api.post("/payment/initiate", {
              order_id: orderData.id,
              payment_method: "bakong"
            });

            if (payRes.data.success) {
              setQrImageUrl(payRes.data.qr_image_url);
              setActiveOrderId(orderData.id);
              setShowQRModal(true);
              setQrTimer(300); // 5 minutes
              return;
            }
          } catch (payErr) {
            console.error("Failed to initiate Bakong payment", payErr);
            setValidationError("Order was created, but failed to load Bakong KHQR. You can try paying from 'My Orders'.");
            return;
          }
        }

        // Cash on Delivery
        clearCart();
        setOrderSuccess(true);
        setTimeout(() => {
          navigate("/customer/orders");
        }, 3000);
      }
    } catch (err) {
      console.error(err);
      setValidationError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="checkout-success-container">
        <div className="checkout-success-card">
          <FaCheckCircle className="success-icon animate-bounce" />
          <h2>Order Placed Successfully!</h2>
          <p>Thank you for your order. We are preparing your food now.</p>
          <p className="redirect-note">Redirecting to your orders log in a few seconds...</p>
          <Link to="/customer/orders" className="success-btn">Go to My Orders</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <Link to="/cart" className="back-to-cart">
          <FaArrowLeft /> Back to Cart
        </Link>
        <h2>Checkout</h2>
      </div>

      {loadingUser ? (
        <div className="checkout-loading">
          <FaSpinner className="spin-icon" />
          <p>Loading your details...</p>
        </div>
      ) : (
        <div className="checkout-layout">
          {/* Checkout Details Form */}
          <form className="checkout-form" onSubmit={handleSubmitOrder}>
            <div className="checkout-section">
              <h3><FaMapMarkerAlt /> Delivery Details</h3>
              
              <div className="form-group">
                <label htmlFor="customer-name">Recipient Name</label>
                <input
                  type="text"
                  id="customer-name"
                  value={user?.name || ""}
                  disabled
                  placeholder="Your Name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone-number">Phone Number</label>
                <div className="input-with-icon">
                  <FaPhoneAlt className="field-icon" />
                  <input
                    type="tel"
                    id="phone-number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="Enter phone number for delivery contact"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="delivery-address">Delivery Address</label>
                <textarea
                  id="delivery-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="Enter complete shipping/delivery address details"
                  rows="3"
                />
              </div>
            </div>

            <div className="checkout-section">
              <h3><FaCreditCard /> Payment Method</h3>
              <div className="payment-options">
                <label className={`payment-option-card ${paymentMethod === "cod" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span className="payment-title">Cash on Delivery</span>
                  <span className="payment-desc">Pay with cash when food is delivered</span>
                </label>

                <label className={`payment-option-card ${paymentMethod === "bakong" ? "active" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="bakong"
                    checked={paymentMethod === "bakong"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span className="payment-title payment-bakong-lbl">Bakong KHQR</span>
                  <span className="payment-desc">Scan & pay instantly in KHR or USD</span>
                </label>


              </div>
            </div>

            {validationError && <div className="error-alert">{validationError}</div>}

            <button type="submit" className="place-order-btn" disabled={submitting}>
              {submitting ? (
                <>
                  <FaSpinner className="spin-icon" /> Placing Order...
                </>
              ) : (
                `Place Order - $${total.toFixed(2)}`
              )}
            </button>
          </form>

          {/* Order Summary & Coupon Panel */}
          <div className="checkout-sidebar">
            <div className="summary-card">
              <h3>Order Summary</h3>
              
              <div className="summary-items">
                {cartItems.map((item) => (
                  <div className="summary-item" key={item.key}>
                    <img src={resolveImageSrc(item.image)} alt={item.name} />
                    <div className="summary-item-info">
                      <h4>{item.name}</h4>
                      <p className="summary-item-qty">Qty: {item.qty}</p>
                    </div>
                    <span className="summary-item-subtotal">
                      ${(item.qty * item.price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon input */}
              <div className="coupon-card">
                <h4><FaTicketAlt /> Have a Coupon?</h4>
                {appliedCoupon ? (
                  <div className="applied-coupon-row">
                    <span className="coupon-badge">{appliedCoupon.code}</span>
                    <button type="button" className="remove-coupon-btn" onClick={handleRemoveCoupon}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <form className="coupon-form" onSubmit={handleApplyCoupon}>
                    <input
                      type="text"
                      placeholder="Enter promo code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button type="submit">Apply</button>
                  </form>
                )}
                {couponError && <p className="coupon-msg-error">{couponError}</p>}
                {couponSuccess && <p className="coupon-msg-success">{couponSuccess}</p>}
              </div>

              {/* Price calculations */}
              <div className="price-details">
                <div className="price-row">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {appliedCoupon && (
                  <div className="price-row discount-row">
                    <span>Discount</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="price-row total-row">
                  <span>Grand Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Payment Gateway Modal */}
      {showQRModal && (
        <div className="payment-modal-overlay">
          <div className="payment-modal-card">
            <button className="payment-modal-close" onClick={() => setShowQRModal(false)} disabled={submitting}>
              <FaTimes />
            </button>

            <div className="payment-modal-header">
              <div className={`bank-logo-badge ${paymentMethod}`}>
                <FaQrcode />
              </div>
              <h4>Bakong KHQR Payment</h4>
              <p>Phon Lyhor Merchant Account</p>
            </div>

            <div className="payment-modal-amount">
              <h3>${total.toFixed(2)}</h3>
              <p>≈ {totalRiels.toLocaleString()} KHR</p>
            </div>

            {/* Real QR Code Image fetched from Bakong API */}
            <div className="bakong-qr-image-container">
              {qrImageUrl ? (
                <img src={qrImageUrl} alt="Bakong KHQR" className="bakong-qr-code-img" />
              ) : (
                <div className="qr-loader-placeholder">
                  <FaSpinner className="spin-icon" /> Generating QR...
                </div>
              )}
            </div>

            <div className="payment-modal-instructions">
              <div className="timer-badge">
                Scan QR within: <span className="timer-countdown">{formatTimer(qrTimer)}</span>
              </div>
              {qrTimer === 0 ? (
                <p className="payment-expired-msg">QR code has expired. Please close this modal and place order again.</p>
              ) : (
                <ol>
                  <li>Open your bank application (<strong>Bakong or any KHQR supported app</strong>).</li>
                  <li>Scan the QR code shown above.</li>
                  <li>Authorize payment of <strong>${total.toFixed(2)} ({totalRiels.toLocaleString()} KHR)</strong>.</li>
                  <li>Once done, the order will complete automatically, or click <strong>Confirm Payment</strong> below.</li>
                </ol>
              )}
            </div>

            <div className="payment-modal-actions">
              <button 
                type="button" 
                className="confirm-payment-btn" 
                disabled={submitting || qrTimer === 0}
                onClick={handleManualConfirm}
              >
                {submitting ? (
                  <>
                    <FaSpinner className="spin-icon" /> Verifying...
                  </>
                ) : (
                  "Confirm Payment"
                )}
              </button>
              <button 
                type="button" 
                className="cancel-payment-btn" 
                onClick={() => setShowQRModal(false)}
                disabled={submitting}
              >
                Cancel / Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
