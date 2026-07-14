import { useEffect, useMemo, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Banners.css";

const emptyForm = {
  id: null,
  title: "",
  image: null,
  link: "",
  status: "active",
};

const apiBase = AdminApi.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (
    imagePath.startsWith("http") ||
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

/* Icons */
const EyeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path
      d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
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

const Banners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    getBanners();
  }, []);

  const getBanners = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.get("/banners");
      setBanners(Array.isArray(res.data.banners) ? res.data.banners : []);
      setError(null);
    } catch (err) {
      setError("Failed to load banners");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredBanners = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return banners;
    return banners.filter(
      (b) =>
        b.title?.toLowerCase().includes(term) ||
        b.link?.toLowerCase().includes(term),
    );
  }, [banners, searchTerm]);

  const openModal = (banner = null) => {
    if (banner) {
      setForm({
        id: banner.id,
        title: banner.title || "",
        link: banner.link || "",
        status: banner.status || "active",
        image: null,
      });
      setPreview(banner.image ? getImageUrl(banner.image) : null);
      setIsEditing(true);
    } else {
      setForm({ ...emptyForm });
      setPreview(null);
      setIsEditing(false);
    }
    setShowModal(true);
    setFormErrors({});
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ ...emptyForm });
    setPreview(null);
    setIsEditing(false);
    setFormErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm((prev) => ({ ...prev, image: file }));
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});

    try {
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("link", form.link || "");
      fd.append("status", form.status);
      if (form.image) fd.append("image", form.image);

      if (isEditing) {
        fd.append("_method", "PUT");
        await AdminApi.post(`/banners/${form.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await AdminApi.post("/banners", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      closeModal();
      getBanners();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || "Failed to save banner");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this banner?")) return;
    try {
      await AdminApi.delete(`/banners/${id}`);
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete banner");
    }
  };

  return (
    <div className="banners-container">
      <div className="header">
        <h1>Banners</h1>
        <div className="header-actions">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search banners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => openModal()}>
            <PlusIcon /> Add Banner
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Banner" : "Add New Banner"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="banner-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
                {formErrors.title && (
                  <p className="error-text">{formErrors.title[0]}</p>
                )}
              </div>

              <div className="form-group">
                <label>Link (Optional)</label>
                <input
                  type="url"
                  name="link"
                  value={form.link}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="form-group">
                <label>Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  required={!isEditing}
                />
                {preview && (
                  <div className="image-preview">
                    <img src={preview} alt="Preview" />
                  </div>
                )}
                {formErrors.image && (
                  <p className="error-text">{formErrors.image[0]}</p>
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
                      ? "Update Banner"
                      : "Create Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banners Table */}
      <div className="table-container">
        {loading ? (
          <p className="table-state">Loading...</p>
        ) : filteredBanners.length === 0 ? (
          <p className="table-state">No banners found.</p>
        ) : (
          <table className="banners-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Link</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredBanners.map((banner) => (
                <tr key={banner.id}>
                  <td className="image-cell">
                    {banner.image && (
                      <img
                        src={getImageUrl(banner.image)}
                        alt={banner.title}
                        className="thumbnail"
                      />
                    )}
                  </td>
                  <td>{banner.title}</td>
                  <td>
                    {banner.link ? (
                      <a
                        href={banner.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Visit
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${banner.status}`}>
                      {banner.status}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button
                      className="icon-btn"
                      onClick={() => openModal(banner)}
                      title="Edit"
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="icon-btn"
                      onClick={() => handleDelete(banner.id)}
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

export default Banners;
