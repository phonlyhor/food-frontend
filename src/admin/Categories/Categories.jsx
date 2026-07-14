import { useEffect, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Categories.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash } from "@fortawesome/free-solid-svg-icons";
const emptyForm = {
  id: null,
  name: "",
  description: "",
  status: "active",
  image: null,
};

const apiBase = AdminApi.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

const getImageUrl = (imagePath) => {
  if (!imagePath) return "";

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

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
    setLoading(true);
    try {
      const response = await AdminApi.get("/categories");
      setCategories(response.data.categories || response.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setPreview(null);
    setIsEditing(false);
    setFormErrors({});
  };

  const openModal = (category = null) => {
    if (category) {
      setForm({
        id: category.id,
        name: category.name || "",
        description: category.description || "",
        status: category.status || "active",
        image: null,
      });
      setPreview(category.image ? getImageUrl(category.image) : null);
      setIsEditing(true);
    } else {
      resetForm();
      setIsEditing(false);
    }
    setShowModal(true);
    setFormErrors({});
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, image: file }));
    setPreview(URL.createObjectURL(file));
  };

  const buildFormData = () => {
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description || "");
    fd.append("status", form.status);
    if (form.image) {
      fd.append("image", form.image);
    }
    return fd;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});

    try {
      const fd = buildFormData();

      if (isEditing) {
        fd.append("_method", "PUT");
        await AdminApi.post(`/categories/${form.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await AdminApi.post("/categories", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      closeModal();
      getCategories();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
      } else {
        setError("Failed to save category");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;

    try {
      await AdminApi.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (isEditing && form.id === id) closeModal();
    } catch (err) {
      console.error(err);
      setError("Failed to delete category");
    }
  };

  return (
    <div className="categories-container">
      <div className="header">
        <h1>Categories Management</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>
          Add New Category
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Modal Form */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Category" : "Add New Category"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="category-form">
              <div className="form-group">
                <label>
                  Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className={formErrors.name ? "input-error" : ""}
                />
                {formErrors.name && (
                  <div className="error-text">{formErrors.name[0]}</div>
                )}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                />
                {formErrors.description && (
                  <div className="error-text">{formErrors.description[0]}</div>
                )}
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
                />
                {formErrors.image && (
                  <div className="error-text">{formErrors.image[0]}</div>
                )}

                {preview && (
                  <div className="image-preview">
                    <img src={preview} alt="Preview" />
                    <small>Image Preview</small>
                  </div>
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
                      ? "Update Category"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Categories Table */}
      <div className="table-container">
        {loading ? (
          <div className="loading">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="empty-state">No categories found.</div>
        ) : (
          <table className="categories-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td className="image-cell">
                    {category.image ? (
                      <img
                        src={getImageUrl(category.image)}
                        alt={category.name}
                        className="thumbnail"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = "none"; // Hide broken image
                        }}
                      />
                    ) : (
                      <span className="no-image">—</span>
                    )}
                  </td>
                  <td className="name-cell">{category.name}</td>
                  <td className="description-cell">
                    {category.description || <em>No description</em>}
                  </td>
                  <td>
                    <span className={`status-badge ${category.status}`}>
                      {category.status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="icon-btn icon-btn-edit"
                      onClick={() => openModal(category)}
                      title="Edit"
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </button>
                    <button
                      className="icon-btn icon-btn-delete"
                      onClick={() => handleDelete(category.id)}
                      title="Delete"
                    >
                      <FontAwesomeIcon icon={faTrash} />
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

export default Categories;
