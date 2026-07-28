import { useEffect, useState } from "react";
import { AdminApi } from "../../services/Api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSyncAlt, faShoppingBag, faDollarSign, faUsers, faUtensils, faArrowRight, faClock } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import "./Dashbaord.css";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await AdminApi.get("/admin/dashboard-stats");
      if (response.data.success) {
        setStats(response.data.data);
      }
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch dashboard statistics");
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="dashboard-loading">
        <FontAwesomeIcon icon={faSyncAlt} spin className="spin-icon" />
        <p>Loading administration dashboard stats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error-container">
        <div className="error-box">
          <p>{error}</p>
          <button onClick={fetchDashboardStats}>Retry</button>
        </div>
      </div>
    );
  }

  // Calculate percentages for the order status donut placeholder chart
  const statusStats = stats?.status_stats || {};
  const totalOrders = stats?.total_orders || 0;
  
  const getPercent = (count) => {
    if (totalOrders === 0) return 0;
    return Math.round((count / totalOrders) * 100);
  };

  // Find max monthly revenue to scale the sales bar chart
  const monthlySales = stats?.monthly_sales || [];
  const maxRevenue = monthlySales.reduce((max, curr) => curr.revenue > max ? curr.revenue : max, 0) || 1;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header-row">
        <div>
          <h2>Dashboard Overview</h2>
          <p>Real-time analytics and management actions</p>
        </div>
        <button className="sync-stats-btn" onClick={fetchDashboardStats}>
          <FontAwesomeIcon icon={faSyncAlt} /> Sync Data
        </button>
      </div>

      {/* Dynamic Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon orders-icon">
            <FontAwesomeIcon icon={faShoppingBag} />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Total Orders</span>
            <h2 className="stat-value">{(stats?.total_orders || 0).toLocaleString()}</h2>
            <span className="stat-sub">Across all customer logs</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon revenue-icon">
            <FontAwesomeIcon icon={faDollarSign} />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Total Revenue</span>
            <h2 className="stat-value">${(stats?.total_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
            <span className="stat-sub">From completed orders</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon customers-icon">
            <FontAwesomeIcon icon={faUsers} />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Registered Customers</span>
            <h2 className="stat-value">{(stats?.total_customers || 0).toLocaleString()}</h2>
            <span className="stat-sub">Excludes administrators</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon products-icon">
            <FontAwesomeIcon icon={faUtensils} />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Total Products</span>
            <h2 className="stat-value">{stats?.total_products}</h2>
            <span className="stat-sub">Active menu items</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="dashboard-main">
        {/* Sales Chart (CSS bar chart) */}
        <div className="chart-card">
          <h3>Sales Overview (Recent Months)</h3>
          {monthlySales.length === 0 ? (
            <div className="chart-empty-state">
              <FontAwesomeIcon icon={faClock} className="empty-icon" />
              <p>No completed sales recorded in the past 6 months.</p>
            </div>
          ) : (
            <div className="sales-chart-wrapper">
              <div className="sales-bars">
                {monthlySales.map((item, index) => {
                  const heightPercent = (item.revenue / maxRevenue) * 85; // cap height at 85% for labels
                  return (
                    <div className="sales-bar-column" key={index}>
                      <div className="bar-tooltip">
                        <span>Revenue: ${Number(item.revenue).toFixed(2)}</span>
                        <span>Orders: {item.count}</span>
                      </div>
                      <div className="bar-fill" style={{ height: `${heightPercent}%` }}></div>
                      <span className="bar-label">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Order Status Proportions */}
        <div className="status-card">
          <h3>Order Status Proportions</h3>
          <div className="status-chart-list">
            {[
              { label: "Pending", count: statusStats.pending || 0, color: "#f57f17", pct: getPercent(statusStats.pending || 0) },
              { label: "Processing", count: statusStats.processing || 0, color: "#0d47a1", pct: getPercent(statusStats.processing || 0) },
              { label: "Completed", count: statusStats.completed || 0, color: "#1b5e20", pct: getPercent(statusStats.completed || 0) },
              { label: "Cancelled", count: statusStats.cancelled || 0, color: "#b71c1c", pct: getPercent(statusStats.cancelled || 0) },
            ].map((status, i) => (
              <div className="status-chart-row" key={i}>
                <div className="status-info-label">
                  <span className="status-indicator-dot" style={{ backgroundColor: status.color }}></span>
                  <span className="status-name">{status.label}</span>
                </div>
                <div className="status-bar-bg">
                  <div className="status-bar-fill" style={{ width: `${status.pct}%`, backgroundColor: status.color }}></div>
                </div>
                <span className="status-count-lbl">
                  {status.count} ({status.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="dashboard-bottom-row">
        <div className="recent-orders-card">
          <div className="card-header-with-action">
            <h3>Recent Orders</h3>
            <Link to="/admin/dashboard/orders" className="view-all-link">
              View All Orders <FontAwesomeIcon icon={faArrowRight} />
            </Link>
          </div>

          <div className="recent-orders-table-wrapper">
            {stats?.recent_orders?.length === 0 ? (
              <p className="no-recent-orders">No orders recorded in the system.</p>
            ) : (
              <table className="recent-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recent_orders?.map((order) => (
                    <tr key={order.id}>
                      <td><strong>#{order.id}</strong></td>
                      <td>
                        <div className="customer-meta">
                          <span className="name">{order.user?.name || "Guest"}</span>
                          <span className="phone">{order.phone_number}</span>
                        </div>
                      </td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td><strong>${Number(order.total_amount).toFixed(2)}</strong></td>
                      <td>
                        <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
