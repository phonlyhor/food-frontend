import { useEffect, useState } from "react";
import { AdminApi } from "../../services/Api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faSyncAlt, faMapMarkerAlt, faPhoneAlt, faReceipt, faFilter, faSearch } from "@fortawesome/free-solid-svg-icons";
import "./OrderHistory.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

const OrderHistoryAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Detailed Modal/Pane
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await AdminApi.get("/admin/orders");
      if (response.data.success) {
        setOrders(response.data.data);
      }
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setStatusUpdating(orderId);
    try {
      const response = await AdminApi.put(`/admin/orders/${orderId}`, {
        status: newStatus
      });
      if (response.data.success) {
        // Update local list state
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        // Update currently viewed detail order if matched
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => ({ ...prev, status: newStatus }));
        }
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update order status. Please try again.");
    } finally {
      setStatusUpdating(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status.toLowerCase()) {
      case "pending": return "badge-pending";
      case "processing": return "badge-processing";
      case "completed": return "badge-completed";
      case "cancelled": return "badge-cancelled";
      default: return "badge-default";
    }
  };

  // Filtered orders
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === "all" || order.status.toLowerCase() === statusFilter.toLowerCase();
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || 
      order.id.toString().includes(query) ||
      (order.user?.name && order.user.name.toLowerCase().includes(query)) ||
      (order.phone_number && order.phone_number.includes(query)) ||
      (order.coupon_code && order.coupon_code.toLowerCase().includes(query));

    return matchesStatus && matchesSearch;
  });

  return (
    <div className="admin-orders-container">
      <div className="admin-orders-header">
        <div>
          <h2>Order History Management</h2>
          <p>View, track, and update customer order states</p>
        </div>
        <button className="refresh-btn" onClick={fetchOrders} disabled={loading}>
          <FontAwesomeIcon icon={faSyncAlt} spin={loading} /> Refresh List
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-orders-filters">
        <div className="search-box-container">
          <FontAwesomeIcon icon={faSearch} className="search-icon" />
          <input
            type="text"
            placeholder="Search by Order ID, Customer, Phone, Coupon..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-box-container">
          <FontAwesomeIcon icon={faFilter} className="filter-icon" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="admin-orders-error">{error}</div>}

      <div className="admin-orders-layout">
        {/* Orders Table */}
        <div className="orders-table-wrapper">
          {loading ? (
            <div className="admin-loading-state">
              <FontAwesomeIcon icon={faSyncAlt} spin className="large-spin" />
              <p>Fetching all order records...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty-state">
              <p>No orders match the filter or search criteria.</p>
            </div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Date Placed</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Change Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id} className={selectedOrder?.id === order.id ? "active-row" : ""}>
                    <td><strong>#{order.id}</strong></td>
                    <td>
                      <div className="customer-info-col">
                        <span className="customer-name">{order.user?.name || "Guest User"}</span>
                        <span className="customer-phone">{order.phone_number}</span>
                      </div>
                    </td>
                    <td>{new Date(order.created_at).toLocaleString()}</td>
                    <td><strong>${Number(order.total_amount).toFixed(2)}</strong></td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-selector"
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        disabled={statusUpdating === order.id}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button className="view-detail-btn" onClick={() => setSelectedOrder(order)}>
                        <FontAwesomeIcon icon={faEye} /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Selected Order Detail Sidebar Panel */}
        {selectedOrder && (
          <div className="order-detail-panel">
            <div className="panel-header">
              <h3>Order Detail Summary</h3>
              <button className="close-panel-btn" onClick={() => setSelectedOrder(null)}>&times;</button>
            </div>

            <div className="panel-body">
              <div className="panel-order-meta">
                <h4>Order #{selectedOrder.id}</h4>
                <p>Placed: {new Date(selectedOrder.created_at).toLocaleString()}</p>
                <div className="panel-status-control">
                  <span>Current Status:</span>
                  <select
                    className={`status-selector-large ${getStatusBadgeClass(selectedOrder.status)}`}
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    disabled={statusUpdating === selectedOrder.id}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="panel-section">
                <h5><FontAwesomeIcon icon={faMapMarkerAlt} /> Delivery Information</h5>
                <p><strong>Customer:</strong> {selectedOrder.user?.name || "Guest"}</p>
                <p><strong>Email:</strong> {selectedOrder.user?.email || "N/A"}</p>
                <p><strong>Phone:</strong> <FontAwesomeIcon icon={faPhoneAlt} size="xs" /> {selectedOrder.phone_number}</p>
                <p><strong>Address:</strong> {selectedOrder.address}</p>
              </div>

              {/* Order Items */}
              <div className="panel-section">
                <h5>Items Summary</h5>
                <div className="panel-items-list">
                  {selectedOrder.items?.map(item => (
                    <div className="panel-item" key={item.id}>
                      <img src={resolveImageSrc(item.product?.image)} alt={item.product?.name} />
                      <div className="panel-item-info">
                        <h6>{item.product?.name}</h6>
                        {item.variant && <span className="panel-variant">Size: {item.variant.size}</span>}
                        <span>${Number(item.price).toFixed(2)} x {item.qty}</span>
                      </div>
                      <span className="panel-item-total">
                        ${(item.qty * item.price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Breakdown */}
              <div className="panel-section billing-section">
                <h5><FontAwesomeIcon icon={faReceipt} /> Billing Summary</h5>
                <div className="billing-row">
                  <span>Subtotal</span>
                  <span>${Number(selectedOrder.subtotal).toFixed(2)}</span>
                </div>
                {Number(selectedOrder.discount_amount) > 0 && (
                  <div className="billing-row billing-discount">
                    <span>Discount {selectedOrder.coupon_code && `(${selectedOrder.coupon_code})`}</span>
                    <span>-${Number(selectedOrder.discount_amount).toFixed(2)}</span>
                  </div>
                )}

                <div className="billing-row billing-total">
                  <span>Total Amount</span>
                  <span>${Number(selectedOrder.total_amount).toFixed(2)}</span>
                </div>
                <div className="billing-row payment-method-row">
                  <span>Payment Method</span>
                  <span className="method-tag">{selectedOrder.payment_method?.toUpperCase()}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryAdmin;
