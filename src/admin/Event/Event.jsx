import { useState, useEffect } from "react";
import { AdminApi } from "../../services/Api";
import "./Events.css";
/* Helper for Image URL */
const apiBase = AdminApi.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");
const getImageUrl = (path) => (path ? `${backendBase}/storage/${path}` : "");

/* Helper to strip time from date string */
const formatDate = (dateString) =>
  dateString ? dateString.split(" ")[0] : "-";

/* ---------- Icons (same set used in Banners.jsx) ---------- */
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

const Event = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    button_text: "",
    button_link: "",
    is_active: 1,
    priority: 1,
    image: null,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await AdminApi.get("/events");
      setEvents(res.data.data);
      setError(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.response?.data?.message || "Failed to load events");
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null) fd.append(key, formData[key]);
    });
    if (isEditing) fd.append("_method", "PUT");

    try {
      const url = isEditing ? `/events/${editingId}` : "/events";
      await AdminApi.post(url, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setShowModal(false);
      resetForm();
      fetchEvents();
    } catch (err) {
      console.error("Submit error:", err);
      setError(err.response?.data?.message || "Failed to save event");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    try {
      await AdminApi.delete(`/events/${id}`);
      fetchEvents();
    } catch (err) {
      console.error("Delete error:", err);
      setError(err.response?.data?.message || "Failed to delete event");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      start_date: "",
      end_date: "",
      button_text: "",
      button_link: "",
      is_active: 1,
      priority: 1,
      image: null,
    });
    setEditingId(null);
    setIsEditing(false);
  };

  const openModal = (e = null) => {
    if (e) {
      setEditingId(e.id);
      setFormData({
        ...e,
        image: null,
        start_date: e.start_date.split(" ")[0],
        end_date: e.end_date.split(" ")[0],
      });
      setIsEditing(true);
    } else {
      resetForm();
    }
    setShowModal(true);
    setError(null);
  };

  // "is_active" is a manual flag the admin sets and Laravel never
  // auto-updates it once end_date passes. This computes the *real*
  // expiration from the date so the table doesn't show a misleading
  // "Active" badge for an event that's actually over.
  const isExpired = (event) => {
    if (!event.end_date) return false;
    const end = new Date(event.end_date.split(" ")[0]);
    end.setHours(23, 59, 59, 999);
    return new Date() > end;
  };

  return (
    <div className="banners-container">
      <div className="header">
        <h1>Events Management</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          Add Event
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="table-container">
        <table className="banners-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Title</th>
              <th>Description</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Button Text</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => {
              const expired = isExpired(e);
              return (
                <tr key={e.id}>
                  <td>
                    {e.image && (
                      <img
                        src={getImageUrl(e.image)}
                        className="thumbnail"
                        alt=""
                      />
                    )}
                  </td>
                  <td>{e.title}</td>
                  <td>{e.description}</td>
                  <td>{formatDate(e.start_date)}</td>
                  <td>{formatDate(e.end_date)}</td>
                  <td>{e.button_text || "-"}</td>
                  <td>{e.priority}</td>
                  <td>
                    {expired ? (
                      <span
                        className="status-badge inactive"
                        title="End date has passed — this event is no longer shown to customers regardless of the Active flag"
                      >
                        Expired
                      </span>
                    ) : (
                      <span
                        className={`status-badge ${e.is_active ? "active" : "inactive"}`}
                      >
                        {e.is_active ? "Active" : "Inactive"}
                      </span>
                    )}
                  </td>
                  <td className="action-cell">
                    <button
                      className="icon-btn icon-btn-edit"
                      title="Edit"
                      onClick={() => openModal(e)}
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="icon-btn icon-btn-delete"
                      title="Delete"
                      onClick={() => handleDelete(e.id)}
                    >
                      <TrashIcon />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{isEditing ? "Edit Event" : "Add Event"}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Button Text</label>
                <input
                  name="button_text"
                  value={formData.button_text}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Button Link</label>
                <input
                  name="button_link"
                  value={formData.button_link}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Priority</label>
                <input
                  type="number"
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Image</label>
                <input type="file" name="image" onChange={handleInputChange} />
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Event;
