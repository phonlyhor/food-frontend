import { useEffect, useMemo, useState } from "react";
import { AdminApi } from "../../services/Api";
import "./Products.css";

const emptyForm = {
  id: null,
  category_id: "",
  name: "",
  description: "",
  status: "active",
  image: null,
};

const emptyVariant = {
  id: null,
  size: "",
  price: "",
  stock: "",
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

/* ---------- Icons ---------- */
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

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Create/Edit Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState(null);
  const [variants, setVariants] = useState([emptyVariant]);

  // View Modal
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [variantActionId, setVariantActionId] = useState(null);

  useEffect(() => {
    getProducts();
    getCategories();
  }, []);

  const getProducts = async () => {
    setLoading(true);
    try {
      const res = await AdminApi.get("/products");
      const data = Array.isArray(res.data) ? res.data : res.data.data || [];
      setProducts(data);
      setError(null);
    } catch (err) {
      setError("Failed to load products");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCategories = async () => {
    try {
      const res = await AdminApi.get("/categories");
      const data = res.data.categories || res.data.data || res.data || [];
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return products.filter((p) => {
      const matchesCategory =
        categoryFilter === "all" ||
        String(p.category_id) === String(categoryFilter);

      if (!matchesCategory) return false;

      if (!term) return true;

      const name = (p.name || "").toLowerCase();
      const category = (p.category?.name || "").toLowerCase();
      return name.includes(term) || category.includes(term);
    });
  }, [products, searchTerm, categoryFilter]);

  const openModal = (product = null) => {
    if (product) {
      setForm({
        id: product.id,
        category_id: product.category_id || "",
        name: product.name || "",
        description: product.description || "",
        status: product.status || "active",
        image: null,
      });
      setPreview(product.image ? getImageUrl(product.image) : null);

      const productVariants =
        product.productVariants || product.product_variants || [];
      setVariants(
        productVariants.length > 0
          ? productVariants.map((v) => ({
              id: v.id,
              size: v.size || "",
              price: v.price || "",
              stock: v.stock || "",
            }))
          : [{ ...emptyVariant }],
      );
      setIsEditing(true);
    } else {
      setForm({ ...emptyForm });
      setPreview(null);
      setVariants([{ ...emptyVariant }]);
      setIsEditing(false);
    }
    setShowModal(true);
    setFormErrors({});
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({ ...emptyForm });
    setPreview(null);
    setVariants([{ ...emptyVariant }]);
    setIsEditing(false);
    setFormErrors({});
  };

  const handleProductChange = (e) => {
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

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const addVariantRow = () => {
    setVariants([...variants, { ...emptyVariant }]);
  };

  const removeVariantRow = (index) => {
    if (variants.length === 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormErrors({});
    setError(null);

    try {
      const fd = new FormData();
      fd.append("category_id", form.category_id);
      fd.append("name", form.name);
      fd.append("description", form.description || "");
      fd.append("status", form.status);

      if (form.image) fd.append("image", form.image);

      // Build variants properly
      variants.forEach((variant, index) => {
        if (variant.size?.trim() && variant.price && variant.stock) {
          fd.append(`variants[${index}][size]`, variant.size);
          fd.append(`variants[${index}][price]`, variant.price);
          fd.append(`variants[${index}][stock]`, variant.stock);
          if (variant.id) fd.append(`variants[${index}][id]`, variant.id);
        }
      });

      if (isEditing) {
        fd.append("_method", "PUT");
        await AdminApi.post(`/products/${form.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await AdminApi.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      closeModal();
      getProducts();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setFormErrors(err.response.data.errors || {});
      } else {
        setError(err.response?.data?.message || "Failed to save product");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await AdminApi.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  const openViewModal = (product) => {
    setViewProduct({
      ...product,
      productVariants:
        product.productVariants || product.product_variants || [],
    });
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setViewProduct(null);
  };

  const handleEditFromView = () => {
    if (viewProduct) {
      closeViewModal();
      openModal(viewProduct);
    }
  };

  const handleDeleteVariantFromView = async (variantId) => {
    if (!viewProduct) return;
    if (!window.confirm("Remove this variant?")) return;

    const remaining = (viewProduct.productVariants || []).filter(
      (v) => v.id !== variantId,
    );

    setVariantActionId(variantId);
    try {
      const fd = new FormData();
      fd.append("_method", "PUT");
      fd.append("category_id", viewProduct.category_id || "");
      fd.append("name", viewProduct.name || "");
      fd.append("description", viewProduct.description || "");
      fd.append("status", viewProduct.status || "active");

      remaining.forEach((v, i) => {
        fd.append(`variants[${i}][size]`, v.size);
        fd.append(`variants[${i}][price]`, v.price);
        fd.append(`variants[${i}][stock]`, v.stock);
        fd.append(`variants[${i}][id]`, v.id);
      });

      await AdminApi.post(`/products/${viewProduct.id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setViewProduct((prev) => ({ ...prev, productVariants: remaining }));
      getProducts();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to remove variant");
    } finally {
      setVariantActionId(null);
    }
  };

  const variantCountLabel = (product) => {
    const count =
      product.productVariants?.length || product.product_variants?.length || 0;
    return count === 0
      ? "No sizes"
      : `${count} ${count === 1 ? "Size" : "Sizes"}`;
  };

  return (
    <div className="products-container">
      <div className="header">
        <h1>Products</h1>
        <div className="header-actions">
          <div className="search-box">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="category-filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={() => openModal()}>
            <PlusIcon /> Add Product
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <div className="modal-header">
              <h2>{isEditing ? "Edit Product" : "Add New Product"}</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="product-form">
              <h3>Product Information</h3>

              <div className="form-group">
                <label>
                  Category <span className="required">*</span>
                </label>
                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleProductChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {formErrors.category_id && (
                  <span className="field-error">
                    {formErrors.category_id[0]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleProductChange}
                  required
                />
                {formErrors.name && (
                  <span className="field-error">{formErrors.name[0]}</span>
                )}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleProductChange}
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleProductChange}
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
                {preview && (
                  <div className="image-preview">
                    <img src={preview} alt="preview" />
                  </div>
                )}
              </div>

              <h3>Product Variants</h3>
              <div className="variant-table">
                <div className="variant-table-head">
                  <span>Size</span>
                  <span>Price</span>
                  <span>Stock</span>
                  <span className="variant-remove-head">Remove</span>
                </div>

                {variants.map((variant, index) => (
                  <div key={index} className="variant-row">
                    <input
                      type="text"
                      placeholder="S, M, L..."
                      value={variant.size}
                      onChange={(e) =>
                        handleVariantChange(index, "size", e.target.value)
                      }
                    />
                    <input
                      type="number"
                      placeholder="0.00"
                      value={variant.price}
                      onChange={(e) =>
                        handleVariantChange(index, "price", e.target.value)
                      }
                    />
                    <input
                      type="number"
                      placeholder="0"
                      value={variant.stock}
                      onChange={(e) =>
                        handleVariantChange(index, "stock", e.target.value)
                      }
                    />
                    <button
                      type="button"
                      className="icon-btn icon-btn-delete"
                      onClick={() => removeVariantRow(index)}
                      disabled={variants.length === 1}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-add-variant"
                onClick={addVariantRow}
              >
                <PlusIcon /> Add Variant
              </button>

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
                      ? "Update Product"
                      : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {showViewModal && viewProduct && (
        <div className="modal-overlay">
          <div className="modal-content large">
            <div className="modal-header">
              <h2>Product: {viewProduct.name}</h2>
              <button className="modal-close" onClick={closeViewModal}>
                ×
              </button>
            </div>

            <div className="view-body">
              <h3>Product Information</h3>
              <div className="view-info-grid">
                <div>
                  <span className="view-label">Name</span>
                  <span className="view-value">{viewProduct.name}</span>
                </div>
                <div>
                  <span className="view-label">Category</span>
                  <span className="view-value">
                    {viewProduct.category?.name || "-"}
                  </span>
                </div>
                <div>
                  <span className="view-label">Status</span>
                  <span
                    className={`status-badge ${viewProduct.status || "active"}`}
                  >
                    {viewProduct.status || "active"}
                  </span>
                </div>
              </div>

              <h3>Variants</h3>
              {viewProduct.productVariants &&
              viewProduct.productVariants.length > 0 ? (
                <div className="table-container view-variants-table">
                  <table className="products-table">
                    <thead>
                      <tr>
                        <th>Size</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewProduct.productVariants.map((v) => (
                        <tr key={v.id}>
                          <td>{v.size}</td>
                          <td>${v.price}</td>
                          <td>{v.stock}</td>
                          <td className="action-cell">
                            <button
                              className="icon-btn icon-btn-delete"
                              title="Remove variant"
                              disabled={variantActionId === v.id}
                              onClick={() => handleDeleteVariantFromView(v.id)}
                            >
                              <TrashIcon />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="table-state">
                  No variants found for this product.
                </p>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeViewModal}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEditFromView}
                >
                  <EditIcon /> Edit Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product List Table */}
      <div className="table-container">
        {loading ? (
          <p className="table-state">Loading...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="table-state">No products found.</p>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Variants</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td className="image-cell">
                    {p.image && (
                      <img
                        src={getImageUrl(p.image)}
                        alt={p.name}
                        className="thumbnail"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                    {!p.image && <span className="no-image">-</span>}
                  </td>
                  <td className="name-cell">{p.name}</td>
                  <td>{p.category?.name || "-"}</td>
                  <td>
                    <span className="variant-count">
                      {variantCountLabel(p)}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${p.status || "active"}`}>
                      {p.status || "active"}
                    </span>
                  </td>
                  <td className="action-cell">
                    <button
                      className="icon-btn icon-btn-view"
                      title="View"
                      onClick={() => openViewModal(p)}
                    >
                      <EyeIcon />
                    </button>
                    <button
                      className="icon-btn icon-btn-edit"
                      title="Edit"
                      onClick={() => openModal(p)}
                    >
                      <EditIcon />
                    </button>
                    <button
                      className="icon-btn icon-btn-delete"
                      title="Delete"
                      onClick={() => handleDelete(p.id)}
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

export default Products;
