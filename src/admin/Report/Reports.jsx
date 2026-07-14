import { useEffect, useState } from "react";
import { AdminApi } from "../../services/Api";
import { FaFileInvoiceDollar, FaShoppingBag, FaChartPie, FaBan, FaPrint, FaSearch } from "react-icons/fa";
import "./Reports.css";

const Reports = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Date Filters
  const [filterType, setFilterType] = useState("30days"); // today, 7days, 30days, custom
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchReportStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType, customStart, customEnd]);

  const fetchReportStats = async () => {
    setLoading(true);
    try {
      let params = {};
      const todayStr = new Date().toISOString().split("T")[0];

      if (filterType === "today") {
        params.start_date = todayStr;
        params.end_date = todayStr;
      } else if (filterType === "7days") {
        const start = new Date();
        start.setDate(start.getDate() - 7);
        params.start_date = start.toISOString().split("T")[0];
        params.end_date = todayStr;
      } else if (filterType === "30days") {
        const start = new Date();
        start.setDate(start.getDate() - 30);
        params.start_date = start.toISOString().split("T")[0];
        params.end_date = todayStr;
      } else if (filterType === "custom" && customStart && customEnd) {
        params.start_date = customStart;
        params.end_date = customEnd;
      }

      // If custom is selected but dates aren't filled yet, don't query
      if (filterType === "custom" && (!customStart || !customEnd)) {
        setLoading(false);
        return;
      }

      const res = await AdminApi.get("/admin/reports-stats", { params });
      if (res.data?.success) {
        setReportData(res.data.data);
        setError(null);
      }
    } catch (err) {
      console.error("Failed to load reports stats", err);
      setError("Failed to load analytics statistics.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Filter local sales history table logs
  const filteredSales = reportData?.sales_history?.filter((sale) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (sale.user?.name || "").toLowerCase().includes(term) ||
      (sale.user?.email || "").toLowerCase().includes(term) ||
      (sale.id || "").toString().includes(term) ||
      (sale.payment_method || "").toLowerCase().includes(term) ||
      (sale.status || "").toLowerCase().includes(term)
    );
  }) || [];

  if (loading && !reportData) {
    return (
      <div className="reports-loader-container">
        <div className="reports-spinner"></div>
        <p>Loading analytics reports...</p>
      </div>
    );
  }

  return (
    <div className="admin-reports-wrapper">
      {/* Page Header */}
      <div className="reports-header no-print">
        <div className="header-info">
          <h1>Analytics & Reports</h1>
          <p>Analyze sales metrics, top selling items, and payment statistics</p>
        </div>
        
        <div className="header-actions">
          {/* Print button */}
          <button className="btn-print" onClick={handlePrint}>
            <FaPrint /> Print Summary
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="reports-filter-bar no-print">
        <div className="filter-options">
          <button 
            className={`filter-tab ${filterType === "today" ? "active" : ""}`}
            onClick={() => setFilterType("today")}
          >
            Today
          </button>
          <button 
            className={`filter-tab ${filterType === "7days" ? "active" : ""}`}
            onClick={() => setFilterType("7days")}
          >
            Last 7 Days
          </button>
          <button 
            className={`filter-tab ${filterType === "30days" ? "active" : ""}`}
            onClick={() => setFilterType("30days")}
          >
            Last 30 Days
          </button>
          <button 
            className={`filter-tab ${filterType === "custom" ? "active" : ""}`}
            onClick={() => setFilterType("custom")}
          >
            Custom Range
          </button>
        </div>

        {filterType === "custom" && (
          <div className="custom-date-inputs animate-slide">
            <div className="date-input-group">
              <label>Start Date</label>
              <input 
                type="date" 
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
              />
            </div>
            <div className="date-input-group">
              <label>End Date</label>
              <input 
                type="date" 
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {error && <div className="reports-error-box no-print">{error}</div>}

      {reportData && (
        <div className="report-content-body">
          
          {/* Summary Overview Cards */}
          <div className="reports-overview-grid">
            <div className="metric-card sales-border">
              <div className="metric-icon icon-sales"><FaFileInvoiceDollar /></div>
              <div className="metric-data">
                <span className="metric-title">Total Revenue</span>
                <h3 className="metric-value">${reportData.total_revenue.toFixed(2)}</h3>
              </div>
            </div>

            <div className="metric-card orders-border">
              <div className="metric-icon icon-orders"><FaShoppingBag /></div>
              <div className="metric-data">
                <span className="metric-title">Orders Count</span>
                <h3 className="metric-value">{reportData.total_orders}</h3>
              </div>
            </div>

            <div className="metric-card aov-border">
              <div className="metric-icon icon-aov"><FaChartPie /></div>
              <div className="metric-data">
                <span className="metric-title">Avg. Order Value</span>
                <h3 className="metric-value">${reportData.average_order_value.toFixed(2)}</h3>
              </div>
            </div>

            <div className="metric-card cancelled-border">
              <div className="metric-icon icon-cancelled"><FaBan /></div>
              <div className="metric-data">
                <span className="metric-title">Cancelled Orders</span>
                <h3 className="metric-value">{reportData.cancelled_orders}</h3>
              </div>
            </div>
          </div>

          {/* Breakdown Section Grid */}
          <div className="reports-analytics-breakdown-row">
            {/* Left: Best Sellers List */}
            <div className="reports-details-panel">
              <h3>🏆 Top Selling Products</h3>
              {reportData.best_sellers?.length === 0 ? (
                <div className="empty-panel-state">
                  <p>No products were sold during this period.</p>
                </div>
              ) : (
                <div className="best-sellers-table-wrapper">
                  <table className="reports-mini-table">
                    <thead>
                      <tr>
                        <th>Product Name</th>
                        <th className="align-center">Quantity Sold</th>
                        <th className="align-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.best_sellers.map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong>{item.name}</strong>
                          </td>
                          <td className="align-center">{item.quantity_sold} units</td>
                          <td className="align-right">
                            <strong>${parseFloat(item.revenue).toFixed(2)}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Right: Payment Method Breakdown */}
            <div className="reports-details-panel">
              <h3>💳 Payment Methods Share</h3>
              {reportData.payment_methods?.length === 0 ? (
                <div className="empty-panel-state">
                  <p>No transactions logged.</p>
                </div>
              ) : (
                <div className="payment-shares-list">
                  {reportData.payment_methods.map((method, idx) => {
                    const pct = (method.revenue / (reportData.total_revenue || 1)) * 100;
                    
                    // Format payment method keys nicely
                    let label = method.payment_method;
                    if (method.payment_method === 'cod') label = 'Cash on Delivery';
                    if (method.payment_method === 'bakong') label = 'Bakong KHQR';
                    if (method.payment_method === 'abapayway') label = 'ABA PayWay';

                    return (
                      <div className="payment-share-row" key={idx}>
                        <div className="payment-share-info">
                          <span className="method-name">{label}</span>
                          <span className="method-revenue">${parseFloat(method.revenue).toFixed(2)} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div className="payment-progress-bar-container">
                          <div 
                            className={`payment-progress-fill method-fill-${method.payment_method}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sales History Log Table */}
          <div className="reports-details-panel full-width">
            <div className="panel-header-search no-print">
              <h3>📜 Sales History Logs ({filteredSales.length})</h3>
              
              <div className="search-bar-mini">
                <FaSearch />
                <input 
                  type="text" 
                  placeholder="Search logs by ID, user, status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="print-only">
              <h3>📜 Detailed Sales History Summary</h3>
            </div>

            {filteredSales.length === 0 ? (
              <div className="empty-panel-state">
                <p>No sales matches recorded.</p>
              </div>
            ) : (
              <div className="sales-history-table-wrapper">
                <table className="reports-logs-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Customer Profile</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                      <th className="align-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.map((sale) => (
                      <tr key={sale.id}>
                        <td>
                          <code>#ORD-{sale.id}</code>
                        </td>
                        <td>{new Date(sale.created_at).toLocaleString()}</td>
                        <td>
                          <div className="cust-log-info">
                            <strong>{sale.user?.name || "Unknown Customer"}</strong>
                            <span>{sale.user?.email || "—"}</span>
                          </div>
                        </td>
                        <td className="uppercase-text">
                          {sale.payment_method === 'cod' ? 'COD' : sale.payment_method === 'bakong' ? 'Bakong' : 'ABA'}
                        </td>
                        <td>
                          <span className={`status-tag status-tag-${sale.status}`}>
                            {sale.status}
                          </span>
                        </td>
                        <td className="align-right font-semibold">
                          ${parseFloat(sale.total_amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
