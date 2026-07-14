import { useEffect, useMemo, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Coupons.css";

/* ==================== Icons ==================== */
const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle
      cx="11"
      cy="11"
      r="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="m20 20-3.2-3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const EditIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M12 20h9" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const TrashIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M3 6h18" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6h14Z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M10 11v6M14 11v6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ==================== Component ==================== */
const emptyForm = {
  id: null,
  name: "",
  code: "",
  type: "percentage",
  discount_value: "",
  minimum_order: "",
  usage_limit: "",
  start_date: "",
  end_date: "",
  status: true,
};

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    getCoupons();
  }, []);

  const getCoupons = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.get("/coupons");
      const data = res.data.data || res.data || [];
      setCoupons(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError("Failed to load coupons");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCoupons = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return coupons;
    return coupons.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(term) ||
        (c.code || "").toLowerCase().includes(term),
    );
  }, [coupons, searchTerm]);

  const openModal = (coupon = null) => {
    if (coupon) {
      setForm({
        id: coupon.id,
        name: coupon.name || "",
        code: coupon.code || "",
        type: coupon.type || "percentage",
        discount_value: coupon.discount_value || "",
        minimum_order: coupon.minimum_order || "",
        usage_limit: coupon.usage_limit || "",
        start_date: coupon.start_date ? coupon.start_date.split("T")[0] : "",
        end_date: coupon.end_date ? coupon.end_date.split("T")[0] : "",
        status: coupon.status ?? true,
      });
      setIsEditing(true);
    } else {
      setForm({ ...emptyForm });
      setIsEditing(false);
    }
    setShowModal(true);
    setFormErrors({});
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ ...emptyForm });
    setIsEditing(false);
    setFormErrors({});
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});

    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase(),
        status: !!form.status,
      };

      if (isEditing) {
        await AdminApi.put(`/coupons/${form.id}`, payload);
      } else {
        await AdminApi.post("/coupons", payload);
      }

      closeModal();
      getCoupons();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || "Failed to save coupon");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      await AdminApi.delete(`/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete coupon");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="coupons-container">
      <div className="header">
        <h1>Coupons</h1>
        <div className="header-actions">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search coupons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <PlusIcon /> Add Coupon
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Coupon" : "Add New Coupon"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="coupon-form">
              <div className="form-group">
                <label>Coupon Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
                {formErrors.name && (
                  <p className="error-text">{formErrors.name[0]}</p>
                )}
              </div>

              <div className="form-group">
                <label>Coupon Code</label>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  required
                  style={{ textTransform: "uppercase" }}
                />
                {formErrors.code && (
                  <p className="error-text">{formErrors.code[0]}</p>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select name="type" value={form.type} onChange={handleChange}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Discount Value</label>
                  <input
                    type="number"
                    name="discount_value"
                    value={form.discount_value}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Minimum Order</label>
                  <input
                    type="number"
                    name="minimum_order"
                    value={form.minimum_order}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Usage Limit</label>
                  <input
                    type="number"
                    name="usage_limit"
                    value={form.usage_limit}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    name="end_date"
                    value={form.end_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="status"
                    checked={form.status}
                    onChange={handleChange}
                  />
                  Active Coupon
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : isEditing
                      ? "Update Coupon"
                      : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupons Table - Fixed */}
      <div className="table-container">
        {loading ? (
          <p className="table-state">Loading...</p>
        ) : filteredCoupons.length === 0 ? (
          <p className="table-state">No coupons found.</p>
        ) : (
          <table className="coupons-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Usage</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td>
                    <strong>{coupon.code}</strong>
                  </td>
                  <td>
                    <strong>{coupon.name || "—"}</strong>
                  </td>
                  <td>
                    {coupon.type === "percentage" ? "Percentage" : "Fixed"}
                  </td>
                  <td>
                    {coupon.type === "percentage"
                      ? `${coupon.discount_value}%`
                      : `$${coupon.discount_value}`}
                  </td>
                  <td>${coupon.minimum_order}</td>
                  <td>
                    {coupon.used_count || 0} / {coupon.usage_limit}
                  </td>
                  <td>{formatDate(coupon.end_date)}</td>
                  <td>
                    <span
                      className={`status-badge ${coupon.status ? "active" : "inactive"}`}
                    >
                      {coupon.status ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button
                      className="icon-btn"
                      onClick={() => openModal(coupon)}
                      title="Edit"
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="icon-btn"
                      onClick={() => handleDelete(coupon.id)}
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Coupons;
