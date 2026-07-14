import { useEffect, useMemo, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./LuckyDraws.css";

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
  prize_type: "none",
  prize_value: "",
  chance: "",
  quantity: "",
  is_active: true,
};

const PRIZE_TYPES = [
  { value: "coupon", label: "Coupon" },
  { value: "product", label: "Product" },
  { value: "point", label: "Points" },
  { value: "none", label: "No prize (thanks/try again)" },
];

const LuckyDraws = () => {
  const [activeTab, setActiveTab] = useState("prizes"); // "prizes" or "history"
  const [prizes, setPrizes] = useState([]);
  const [spinLogs, setSpinLogs] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (activeTab === "prizes") {
      getPrizes();
    } else {
      getSpinLogs();
    }
  }, [activeTab]);

  const getPrizes = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.get("/spin-prizes");
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setPrizes(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load prizes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSpinLogs = async () => {
    setLogsLoading(true);
    try {
      const res = await AdminApi.get("/admin/spin-history");
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setSpinLogs(data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load spin history logs");
      console.error(err);
    } finally {
      setLogsLoading(false);
    }
  };

  const filteredPrizes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return prizes;
    return prizes.filter((p) => (p.name || "").toLowerCase().includes(term));
  }, [prizes, searchTerm]);

  const filteredLogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return spinLogs;
    return spinLogs.filter(
      (log) =>
        (log.user?.name || "").toLowerCase().includes(term) ||
        (log.user?.email || "").toLowerCase().includes(term) ||
        (log.spin_prize?.name || "").toLowerCase().includes(term)
    );
  }, [spinLogs, searchTerm]);

  // Sum of all "chance" values
  const totalChance = useMemo(
    () => prizes.reduce((sum, p) => sum + parseFloat(p.chance || 0), 0),
    [prizes],
  );

  const openModal = (prize = null) => {
    if (prize) {
      setForm({
        id: prize.id,
        name: prize.name || "",
        prize_type: prize.prize_type || "none",
        prize_value: prize.prize_value || "",
        chance: prize.chance ?? "",
        quantity: prize.quantity ?? "",
        is_active: prize.is_active ?? true,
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
    setError(null);

    try {
      const payload = {
        name: form.name,
        prize_type: form.prize_type,
        prize_value: form.prize_value || null,
        chance: form.chance,
        quantity: form.quantity,
        is_active: !!form.is_active,
      };

      if (isEditing) {
        await AdminApi.put(`/spin-prizes/${form.id}`, payload);
      } else {
        await AdminApi.post("/spin-prizes", payload);
      }

      closeModal();
      getPrizes();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || "Failed to save prize");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prize?")) return;
    try {
      await AdminApi.delete(`/spin-prizes/${id}`);
      setPrizes((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete prize");
    }
  };

  const prizeTypeLabel = (type) =>
    PRIZE_TYPES.find((t) => t.value === type)?.label || type;

  return (
    <div className="spin-prizes-container">
      {/* Header and Toggle Navigation */}
      <div className="header">
        <div className="header-title-tabs-box">
          <h1>Lucky Draw Management</h1>
          <div className="lucky-admin-tabs">
            <button
              className={`tab-btn ${activeTab === "prizes" ? "active" : ""}`}
              onClick={() => { setActiveTab("prizes"); setSearchTerm(""); }}
            >
              Wheel Prizes List
            </button>
            <button
              className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
              onClick={() => { setActiveTab("history"); setSearchTerm(""); }}
            >
              Spin Activity Logs
            </button>
          </div>
        </div>

        <div className="header-actions">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder={activeTab === "prizes" ? "Search prizes..." : "Search logs by name, email..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {activeTab === "prizes" && (
            <button className="btn btn-primary" onClick={() => openModal()}>
              <PlusIcon /> Add Prize
            </button>
          )}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Conditionally Render Tab views */}
      {activeTab === "prizes" ? (
        <>
          <div
            className={`chance-summary ${totalChance > 100 ? "over" : totalChance === 100 ? "ok" : "under"}`}
          >
            Total chance across all prizes:{" "}
            <strong>{totalChance.toFixed(2)}%</strong>
            {totalChance > 100 &&
              " — this exceeds 100%, odds won't add up correctly."}
            {totalChance < 100 &&
              totalChance > 0 &&
              ` — ${(100 - totalChance).toFixed(2)}% left unassigned (treated as no-win).`}
          </div>

          <div className="table-container">
            {loading ? (
              <p className="table-state">Loading prizes...</p>
            ) : filteredPrizes.length === 0 ? (
              <p className="table-state">No prizes found.</p>
            ) : (
              <table className="spin-prizes-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Value</th>
                    <th>Chance</th>
                    <th>Quantity Left</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrizes.map((prize) => (
                    <tr key={prize.id}>
                      <td>
                        <strong>{prize.name}</strong>
                      </td>
                      <td>{prizeTypeLabel(prize.prize_type)}</td>
                      <td>{prize.prize_value || "—"}</td>
                      <td>{parseFloat(prize.chance).toFixed(2)}%</td>
                      <td>
                        <span
                          className={prize.quantity <= 0 ? "quantity-empty" : ""}
                        >
                          {prize.quantity}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-badge ${prize.is_active ? "active" : "inactive"}`}
                        >
                          {prize.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="action-cell">
                        <button
                          className="icon-btn icon-btn-edit"
                          onClick={() => openModal(prize)}
                          title="Edit"
                        >
                          <EditIcon />
                        </button>
                        <button
                          className="icon-btn icon-btn-delete"
                          onClick={() => handleDelete(prize.id)}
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
        </>
      ) : (
        /* Spin Activity Logs View */
        <div className="table-container">
          {logsLoading ? (
            <p className="table-state">Loading activity logs...</p>
          ) : filteredLogs.length === 0 ? (
            <p className="table-state">No spin logs found.</p>
          ) : (
            <table className="spin-prizes-table">
              <thead>
                <tr>
                  <th>Date Spun</th>
                  <th>Customer Profile</th>
                  <th>Email Address</th>
                  <th>Prize Drawn</th>
                  <th>Prize Type</th>
                  <th>Voucher Code / Value</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.spun_at || log.created_at).toLocaleString()}</td>
                    <td>
                      <strong>{log.user ? log.user.name : "Unknown User"}</strong>
                    </td>
                    <td>{log.user ? log.user.email : "—"}</td>
                    <td>
                      <span className={`status-badge ${log.spin_prize?.prize_type === 'none' ? "inactive" : "active"}`}>
                        {log.spin_prize ? log.spin_prize.name : "Better luck next time!"}
                      </span>
                    </td>
                    <td className="capitalize-text">{log.spin_prize ? log.spin_prize.prize_type : "—"}</td>
                    <td>
                      {log.spin_prize?.prize_value ? (
                        <code className="admin-prize-code-val">{log.spin_prize.prize_value}</code>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Prize" : "Add New Prize"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="prize-form">
              <div className="form-group">
                <label>Prize Name</label>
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

              <div className="form-row">
                <div className="form-group">
                  <label>Prize Type</label>
                  <select
                    name="prize_type"
                    value={form.prize_type}
                    onChange={handleChange}
                  >
                    {PRIZE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {formErrors.prize_type && (
                    <p className="error-text">{formErrors.prize_type[0]}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    Prize Value{" "}
                    <span className="hint">
                      (coupon code / product ID / point amount)
                    </span>
                  </label>
                  <input
                    type="text"
                    name="prize_value"
                    value={form.prize_value}
                    onChange={handleChange}
                    disabled={form.prize_type === "none"}
                    placeholder={form.prize_type === "none" ? "Not needed" : ""}
                  />
                  {formErrors.prize_value && (
                    <p className="error-text">{formErrors.prize_value[0]}</p>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Chance (%)</label>
                  <input
                    type="number"
                    name="chance"
                    min="0"
                    max="100"
                    step="0.01"
                    value={form.chance}
                    onChange={handleChange}
                    required
                  />
                  {formErrors.chance && (
                    <p className="error-text">{formErrors.chance[0]}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Quantity Available</label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    value={form.quantity}
                    onChange={handleChange}
                    required
                  />
                  {formErrors.quantity && (
                    <p className="error-text">{formErrors.quantity[0]}</p>
                  )}
                </div>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                  />
                  Active (included in the spin)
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
                      ? "Update Prize"
                      : "Create Prize"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LuckyDraws;
