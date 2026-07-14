import { useEffect, useMemo, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Promotions.css";

const emptyForm = {
  id: null,
  name: "",
  description: "",
  type: "percentage",
  discount_value: "",
  start_date: "",
  end_date: "",
  status: true,
  product_ids: [],
};

/* ---------- Icons ---------- */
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

const Promotions = () => {
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [form, setForm] = useState(emptyForm);
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    getPromotions();
    getProducts();
  }, []);

  const getPromotions = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.get("/promotions");
      const data = res.data.data || res.data || [];
      setPromotions(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      setError("Failed to load promotions");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getProducts = async () => {
    try {
      const res = await AdminApi.get("/products");
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setProducts(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPromotions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return promotions;
    return promotions.filter((p) =>
      (p.name || "").toLowerCase().includes(term),
    );
  }, [promotions, searchTerm]);

  const filteredProductOptions = useMemo(() => {
    const term = productSearch.trim().toLowerCase();
    if (!term) return products;
    return products.filter((p) => (p.name || "").toLowerCase().includes(term));
  }, [products, productSearch]);

  const openModal = (promotion = null) => {
    if (promotion) {
      setForm({
        id: promotion.id,
        name: promotion.name || "",
        description: promotion.description || "",
        type: promotion.type || "percentage",
        discount_value: promotion.discount_value || "",
        start_date: promotion.start_date
          ? promotion.start_date.split("T")[0]
          : "",
        end_date: promotion.end_date ? promotion.end_date.split("T")[0] : "",
        status: promotion.status ?? true,
        product_ids: (promotion.products || []).map((p) => p.id),
      });
      setIsEditing(true);
    } else {
      setForm({ ...emptyForm });
      setIsEditing(false);
    }
    setProductSearch("");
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

  const toggleProduct = (productId) => {
    setForm((prev) => {
      const exists = prev.product_ids.includes(productId);
      return {
        ...prev,
        product_ids: exists
          ? prev.product_ids.filter((id) => id !== productId)
          : [...prev.product_ids, productId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});
    setError(null);

    try {
      const payload = {
        name: form.name,
        description: form.description || "",
        type: form.type,
        discount_value: form.discount_value,
        start_date: form.start_date,
        end_date: form.end_date,
        status: !!form.status,
        product_ids: form.product_ids,
      };

      if (isEditing) {
        await AdminApi.put(`/promotions/${form.id}`, payload);
      } else {
        await AdminApi.post("/promotions", payload);
      }

      closeModal();
      getPromotions();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
        setError(err.response.data.message || "Validation failed.");
      } else {
        setError(
          err.response?.data?.message ||
            (isEditing
              ? "Failed to update promotion"
              : "Failed to create promotion"),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this promotion?")) return;
    try {
      await AdminApi.delete(`/promotions/${id}`);
      setPromotions((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      setError(
        "Failed to delete promotion (check that PromotionController@destroy exists)",
      );
    }
  };

  // "status" is a manual checkbox the admin sets and Laravel never
  // auto-updates it when end_date passes. So a promotion can be
  // status=true in the DB long after it's actually over. This computes
  // the *real* expiration from the date, independent of that stale flag,
  // so the admin table doesn't show a misleading "Active" badge.
  const isExpired = (promotion) => {
    if (!promotion.end_date) return false;
    const end = new Date(promotion.end_date);
    end.setHours(23, 59, 59, 999);
    return new Date() > end;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const discountLabel = (promotion) =>
    promotion.type === "percentage"
      ? `${promotion.discount_value}%`
      : `$${promotion.discount_value}`;

  const productCountLabel = (promotion) => {
    const count = promotion.products?.length || 0;
    return count === 0
      ? "No products"
      : `${count} ${count === 1 ? "Product" : "Products"}`;
  };

  return (
    <div className="promotions-container">
      <div className="header">
        <h1>Promotions</h1>
        <div className="header-actions">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search promotions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <PlusIcon /> Add Promotion
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Promotion" : "Add New Promotion"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="promotion-form">
              <h3>Promotion Information</h3>

              <div className="form-group">
                <label>Promotion Name</label>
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
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                />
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
                  {formErrors.discount_value && (
                    <p className="error-text">{formErrors.discount_value[0]}</p>
                  )}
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
                  {formErrors.end_date && (
                    <p className="error-text">{formErrors.end_date[0]}</p>
                  )}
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
                  Active Promotion
                </label>
              </div>

              <h3>
                Products{" "}
                <span className="product-select-count">
                  ({form.product_ids.length} selected)
                </span>
              </h3>

              <div className="product-select">
                <div className="product-select-search">
                  <SearchIcon />
                  <input
                    type="text"
                    placeholder="Search products to add..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>

                <div className="product-select-list">
                  {filteredProductOptions.length === 0 ? (
                    <p className="table-state">No products found.</p>
                  ) : (
                    filteredProductOptions.map((p) => (
                      <label key={p.id} className="product-option">
                        <input
                          type="checkbox"
                          checked={form.product_ids.includes(p.id)}
                          onChange={() => toggleProduct(p.id)}
                        />
                        <span className="product-option-name">{p.name}</span>
                        <span className="product-option-category">
                          {p.category?.name || ""}
                        </span>
                      </label>
                    ))
                  )}
                </div>
                {formErrors.product_ids && (
                  <p className="error-text">{formErrors.product_ids[0]}</p>
                )}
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
                      ? "Update Promotion"
                      : "Create Promotion"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promotions Table */}
      <div className="table-container">
        {loading ? (
          <p className="table-state">Loading...</p>
        ) : filteredPromotions.length === 0 ? (
          <p className="table-state">No promotions found.</p>
        ) : (
          <table className="promotions-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Discount</th>
                <th>Products</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPromotions.map((promotion) => {
                const expired = isExpired(promotion);
                return (
                  <tr key={promotion.id}>
                    <td className="name-cell">{promotion.name}</td>
                    <td>
                      {promotion.type === "percentage" ? "Percentage" : "Fixed"}
                    </td>
                    <td>{discountLabel(promotion)}</td>
                    <td>
                      <span className="product-count">
                        {productCountLabel(promotion)}
                      </span>
                    </td>
                    <td>{formatDate(promotion.end_date)}</td>
                    <td>
                      {expired ? (
                        <span
                          className="status-badge inactive"
                          title="End date has passed — this promotion no longer shows on the storefront regardless of the Active flag"
                        >
                          Expired
                        </span>
                      ) : (
                        <span
                          className={`status-badge ${promotion.status ? "active" : "inactive"}`}
                        >
                          {promotion.status ? "Active" : "Inactive"}
                        </span>
                      )}
                    </td>
                    <td className="action-cell">
                      <button
                        className="icon-btn icon-btn-edit"
                        onClick={() => openModal(promotion)}
                        title="Edit"
                      >
                        <EditIcon />
                      </button>
                      <button
                        className="icon-btn icon-btn-delete"
                        onClick={() => handleDelete(promotion.id)}
                        title="Delete"
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Promotions;
