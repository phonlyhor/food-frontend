import { memo, useEffect, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Customers.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faUsers, faUser } from "@fortawesome/free-solid-svg-icons";

const apiBase = AdminApi.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://") ||
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }
  const normalized = imagePath.replace(/^\/+/, "");
  const relative = normalized.startsWith("storage/")
    ? normalized
    : `storage/${normalized}`;
  return `${backendBase}/${relative}`;
};

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await AdminApi.get("/admin/customers");
      setCustomers(response.data.customers || []);
      setError(null);
    } catch (err) {
      console.error("Failed to load customers", err);
      setError("Failed to load customer list");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const filteredCustomers = customers.filter((customer) => {
    const name = customer.name?.toLowerCase() || "";
    const email = customer.email?.toLowerCase() || "";
    const phone = customer.phone_number?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return name.includes(query) || email.includes(query) || phone.includes(query);
  });

  return (
    <div className="customers-container">
      <div className="customers-header">
        <div className="customers-title-group">
          <h2>Customers List</h2>
          <p>View and manage registered customer profiles</p>
        </div>
        <div className="customers-actions">
          <div className="customers-search-box">
            <FontAwesomeIcon icon={faSearch} />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="customers-loading">Loading customers data...</div>
      ) : error ? (
        <div className="customers-loading" style={{ color: "#c53030" }}>{error}</div>
      ) : filteredCustomers.length === 0 ? (
        <div className="customers-empty">
          <FontAwesomeIcon icon={faUsers} />
          <p>No customers found matching your search query.</p>
        </div>
      ) : (
        <div className="customers-card">
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Gender</th>
                  <th>Phone Number</th>
                  <th>Address</th>
                  <th>Date of Birth</th>
                  <th>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => {
                  const avatarUrl = getImageUrl(customer.profile_picture);
                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-info-cell">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={customer.name}
                              className="customer-avatar"
                            />
                          ) : (
                            <div className="customer-avatar-placeholder">
                              {getInitials(customer.name)}
                            </div>
                          )}
                          <div>
                            <div className="customer-name">{customer.name}</div>
                            <div className="customer-email">{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`gender-badge ${(customer.gender || "other").toLowerCase()}`}>
                          {customer.gender || "N/A"}
                        </span>
                      </td>
                      <td>{customer.phone_number || "N/A"}</td>
                      <td>{customer.address || "N/A"}</td>
                      <td>
                        {customer.date_of_birth
                          ? new Date(customer.date_of_birth).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </td>
                      <td>
                        {customer.created_at
                          ? new Date(customer.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(Customers);
