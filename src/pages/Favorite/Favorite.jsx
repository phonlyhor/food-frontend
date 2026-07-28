import { useEffect, useState } from "react";
import { FaHeart, FaTrash } from "react-icons/fa";
import Api from "../../services/Api";
import "./Favorite.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  return `${BASE_URL}${image}`;
};

const Favorite = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await Api.get("/favorites");
      setFavorites(Array.isArray(res.data) ? res.data : res.data.data || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.status === 401
          ? "Please log in to view your favorites."
          : "Failed to load favorites.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (favoriteId) => {
    setRemovingId(favoriteId);
    try {
      await Api.delete(`/favorites/${favoriteId}`);
      setFavorites((prev) => prev.filter((f) => f.id !== favoriteId));
      window.dispatchEvent(new Event("favorites-changed"));
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to remove favorite.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <section className="favorites-page">
      <div className="favorites-title">
        <h2>
          <FaHeart /> My Favorites
        </h2>
        <p>Products you've saved for later</p>
      </div>

      {error && <div className="favorites-error">{error}</div>}

      {loading && <p className="favorites-state">Loading your favorites…</p>}

      {!loading && !error && favorites.length === 0 && (
        <p className="favorites-state">
          You haven't added any favorites yet. Tap the heart icon on a product
          to save it here.
        </p>
      )}

      {!loading && favorites.length > 0 && (
        <div className="favorites-grid">
          {favorites.map((fav) => {
            const product = fav.product;
            if (!product) return null;

            return (
              <div className="favorite-card" key={fav.id}>
                <div className="favorite-image-wrap">
                  <img
                    src={resolveImageSrc(product.image)}
                    alt={product.name}
                    onError={(ev) => {
                      if (ev.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
                      ev.currentTarget.src = FALLBACK_IMAGE;
                    }}
                  />
                  <button
                    className="favorite-remove-btn"
                    onClick={() => handleRemove(fav.id)}
                    disabled={removingId === fav.id}
                    title="Remove from favorites"
                  >
                    <FaTrash />
                  </button>
                </div>
                <div className="favorite-info">
                  <h3>{product.name}</h3>
                  {product.description && <p>{product.description}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Favorite;
