import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaShoppingBag, FaCalendarAlt, FaMapMarkerAlt, FaPhoneAlt, FaChevronDown, FaChevronUp, FaSpinner, FaReceipt } from "react-icons/fa";
import Api from "../../services/Api";
import "./MyOrders.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

const MyOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrders, setExpandedOrders] = useState({});

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/customer/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await Api.get("/orders");
        if (res.data.success) {
          setOrders(res.data.data);
          // Auto-expand the first order if exists
          if (res.data.data.length > 0) {
            setExpandedOrders({ [res.data.data[0].id]: true });
          }
        }
      } catch (err) {
        console.error("Failed to load customer orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const toggleExpand = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  const getStatusClass = (status) => {
    switch (status.toLowerCase()) {
      case "pending": return "status-pending";
      case "processing": return "status-processing";
      case "completed": return "status-completed";
      case "cancelled": return "status-cancelled";
      default: return "status-default";
    }
  };

  if (loading) {
    return (
      <div className="orders-loading">
        <FaSpinner className="spin-icon" />
        <p>Loading your order logs...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <FaShoppingBag className="empty-icon" />
        <h2>No Orders Found</h2>
        <p>You haven't placed any orders yet. Let's grab some delicious food!</p>
        <Link to="/product" className="empty-btn">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="orders-header">
        <h2>My Orders</h2>
        <p>Track and view history of your placed orders</p>
      </div>

      <div className="orders-list">
        {orders.map((order) => {
          const isExpanded = expandedOrders[order.id];
          const orderDate = new Date(order.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          });

          return (
            <div className="order-card" key={order.id}>
              {/* Order Header Summary */}
              <div className="order-card-header" onClick={() => toggleExpand(order.id)}>
                <div className="order-meta-info">
                  <span className="order-id">Order #{order.id}</span>
                  <span className="order-date"><FaCalendarAlt /> {orderDate}</span>
                </div>
                
                <div className="order-header-right">
                  <span className={`order-status-badge ${getStatusClass(order.status)}`}>
                    {order.status}
                  </span>
                  <span className="order-header-total">${Number(order.total_amount).toFixed(2)}</span>
                  <button className="expand-trigger-btn">
                    {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                  </button>
                </div>
              </div>

              {/* Order Details Body */}
              {isExpanded && (
                <div className="order-card-body">
                  <div className="order-details-grid">
                    {/* Items Section */}
                    <div className="order-details-items">
                      <h4>Items Ordered</h4>
                      <div className="details-items-list">
                        {order.items?.map((item) => (
                          <div className="details-item" key={item.id}>
                            <img src={resolveImageSrc(item.product?.image)} alt={item.product?.name} />
                            <div className="details-item-meta">
                              <h5>{item.product?.name}</h5>
                              {item.variant && <span className="item-variant">Size: {item.variant.size}</span>}
                              <span className="item-unit-price">${Number(item.price).toFixed(2)} each</span>
                            </div>
                            <div className="details-item-right">
                              <span className="details-item-qty">Qty: {item.qty}</span>
                              <span className="details-item-total">
                                ${(item.qty * item.price).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery & Cost Summary */}
                    <div className="order-details-summary">
                      <div className="summary-block">
                        <h4><FaMapMarkerAlt /> Delivery Information</h4>
                        <p className="delivery-detail">
                          <strong>Recipient:</strong> {order.user?.name || "Customer"}
                        </p>
                        <p className="delivery-detail">
                          <strong>Phone:</strong> <FaPhoneAlt size={12} /> {order.phone_number}
                        </p>
                        <p className="delivery-detail">
                          <strong>Address:</strong> {order.address}
                        </p>
                      </div>

                      <div className="summary-block">
                        <h4><FaReceipt /> Payment Details</h4>
                        <p className="delivery-detail">
                          <strong>Method:</strong> {order.payment_method === "cod" ? "Cash on Delivery" : order.payment_method}
                        </p>
                        
                        <div className="receipt-breakdown">
                          <div className="receipt-row">
                            <span>Subtotal</span>
                            <span>${Number(order.subtotal).toFixed(2)}</span>
                          </div>
                          {Number(order.discount_amount) > 0 && (
                            <div className="receipt-row receipt-discount">
                              <span>Discount {order.coupon_code && `(${order.coupon_code})`}</span>
                              <span>-${Number(order.discount_amount).toFixed(2)}</span>
                            </div>
                          )}

                          <div className="receipt-row receipt-grand-total">
                            <span>Total Paid</span>
                            <span>${Number(order.total_amount).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MyOrders;
