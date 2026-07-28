import { memo, useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaShoppingCart } from "react-icons/fa";
import "./Menu.css";
import api from "../../services/Api";
import { addToCart } from "../../utils/cart";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const unwrap = (payload, key) =>
  Array.isArray(payload) ? payload : payload?.data || payload?.[key] || [];

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

// Accepts 1, "1", true, "true", or "active" as "active" — whatever shape
// the API sends. Everything else (0, "0", false, "inactive", null, undefined)
// is treated as inactive.
const isPromotionStatusActive = (status) => {
  if (status === 1 || status === true) return true;
  if (typeof status === "string") {
    const normalized = status.trim().toLowerCase();
    return (
      normalized === "1" || normalized === "true" || normalized === "active"
    );
  }
  return false;
};

// Compare by calendar day only (midnight-to-midnight), so a promotion that
// ends "today" is still valid until end of today, and one that ended
// yesterday is correctly excluded regardless of time-of-day quirks.
const toDateOnly = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

const getBestPromotion = (promotions = []) => {
  if (!promotions || promotions.length === 0) return null;

  const todayOnly = toDateOnly(new Date());

  const activePromotions = promotions.filter((promo) => {
    if (!isPromotionStatusActive(promo.status)) return false;

    const startDateOnly = toDateOnly(promo.start_date);
    const endDateOnly = toDateOnly(promo.end_date);

    if (!startDateOnly || !endDateOnly) return false;

    return todayOnly >= startDateOnly && todayOnly <= endDateOnly;
  });

  if (activePromotions.length === 0) return null;

  return activePromotions.sort(
    (a, b) => parseFloat(b.discount_value) - parseFloat(a.discount_value),
  )[0];
};

// Calculate discounted price
const calculateDiscountedPrice = (price, promotion) => {
  if (!promotion) return price;
  const discountValue = parseFloat(promotion.discount_value || 0);

  if (promotion.type === "percentage") {
    return price * (1 - discountValue / 100);
  }
  return Math.max(0, price - discountValue);
};

// Renamed from MenuCard -> FoodCard: this is the per-item card, distinct
// from the MenuCard list component below (which shares this file's name
// since the folder/export is "MenuCard"). Having both named MenuCard was
// a duplicate declaration and failed to compile.
const FoodCard = ({ food, initialFavoriteId }) => {
  const navigate = useNavigate();
  const variants = food.product_variants || food.productVariants || [];
  const promotions =
    food.promotions || food.promotion || food.product_promotions || [];

  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id ?? null,
  );
  const [qty, setQty] = useState(1);
  const [isFavorite, setIsFavorite] = useState(!!initialFavoriteId);
  const [favoriteId, setFavoriteId] = useState(initialFavoriteId ?? null);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  const goToDetail = () => {
    navigate(`/product/${food.id}`);
  };

  const toggleFavorite = async (e) => {
    // Stop the click from bubbling up to the image wrapper and
    // triggering navigation to the detail page.
    e.stopPropagation();
    if (favoriteLoading) return;
    setFavoriteLoading(true);

    try {
      if (isFavorite) {
        if (favoriteId) {
          await api.delete(`/favorites/${favoriteId}`);
        }
        setIsFavorite(false);
        setFavoriteId(null);
        window.dispatchEvent(new Event("favorites-changed"));
      } else {
        const res = await api.post("/favorites", { product_id: food.id });
        setIsFavorite(true);
        setFavoriteId(res.data?.data?.id ?? null);
        window.dispatchEvent(new Event("favorites-changed"));
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setIsFavorite(true);
      } else if (err.response?.status === 401) {
        console.error("Please log in to save favorites.");
      } else {
        console.error("Failed to update favorite", err);
      }
    } finally {
      setFavoriteLoading(false);
    }
  };

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0];

  const bestPromotion = useMemo(
    () => getBestPromotion(promotions),
    [promotions],
  );

  const originalPrice = selectedVariant
    ? Number(selectedVariant.price || 0)
    : 0;
  const discountedPrice = calculateDiscountedPrice(
    originalPrice,
    bestPromotion,
  );

  const outOfStock = selectedVariant ? selectedVariant.stock <= 0 : true;

  const [justAdded, setJustAdded] = useState(false);

  const handleAddToCart = () => {
    if (outOfStock) return;
    addToCart({
      productId: food.id,
      variantId: selectedVariant?.id ?? null,
      name: selectedVariant?.size
        ? `${food.name} (${selectedVariant.size})`
        : food.name,
      image: food.image,
      price: discountedPrice,
      qty,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div className="menu-card">
      <div
        className="image-wrap"
        onClick={goToDetail}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") goToDetail();
        }}
        style={{ cursor: "pointer" }}
      >
        <img
          src={resolveImageSrc(food.image)}
          alt={food.name}
          onError={(e) => {
            if (e.currentTarget.src.endsWith(FALLBACK_IMAGE)) return;
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
        />

        {bestPromotion && (
          <div className="promotion-badge">
            🔥 {bestPromotion.discount_value}
            {bestPromotion.type === "percentage" ? "% OFF" : " OFF"}
          </div>
        )}

        <button
          className={`favorite-btn ${isFavorite ? "active" : ""}`}
          onClick={toggleFavorite}
          disabled={favoriteLoading}
          aria-label="Toggle favorite"
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <FaHeart />
        </button>
      </div>

      <div className="menu-info">
        <h3>{food.name}</h3>

        {variants.length > 1 ? (
          <div className="variant-row">
            {variants.map((v) => (
              <button
                key={v.id}
                className={`variant-chip ${
                  v.id === selectedVariantId ? "active" : ""
                }`}
                onClick={() => setSelectedVariantId(v.id)}
              >
                {v.size}
              </button>
            ))}
          </div>
        ) : (
          <p className="variant">{selectedVariant?.size || "Regular"}</p>
        )}

        <div className="rating-row">
          <span className="price">
            {bestPromotion ? (
              <>
                <span className="original-price">
                  ${originalPrice.toFixed(2)}
                </span>
                <span className="discounted-price">
                  ${discountedPrice.toFixed(2)}
                </span>
              </>
            ) : (
              `$${originalPrice.toFixed(2)}`
            )}
          </span>

          {outOfStock && <span className="out-of-stock">Out of stock</span>}
        </div>

        <div className="cart-row">
          <div className="qty-stepper">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty((q) => q + 1)}>+</button>
          </div>

          <button
            className="add-to-cart"
            disabled={outOfStock}
            onClick={handleAddToCart}
          >
            <FaShoppingCart />
            {justAdded ? "Added!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
};

const MenuCard = ({ activeCategoryId = "all" }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favoriteMap, setFavoriteMap] = useState({});

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await api.get("/products");
        const list = unwrap(res.data, "products");

        if (!cancelled) setProducts(list);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || err.message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    // Load the logged-in user's saved favorites so hearts start in the
    // correct state after a refresh instead of always resetting to empty.
    // If the user isn't logged in this 401s — that's fine, just skip it.
    const loadFavorites = async () => {
      try {
        const res = await api.get("/favorites");
        const list = Array.isArray(res.data) ? res.data : res.data.data || [];
        const map = {};
        list.forEach((fav) => {
          if (fav.product_id) map[fav.product_id] = fav.id;
        });
        if (!cancelled) setFavoriteMap(map);
      } catch (err) {
        // Not logged in or no favorites yet — leave the map empty.
        if (!cancelled) setFavoriteMap({});
      }
    };

    loadProducts();
    loadFavorites();
    return () => {
      cancelled = true;
    };
  }, []);

  const foods = useMemo(() => {
    const active = products.filter((p) => p.status !== "inactive");

    if (activeCategoryId === "all") return active;

    return active.filter((product) => product.category_id === activeCategoryId);
  }, [products, activeCategoryId]);

  return (
    <section className="menu">
      <div className="menu-title">
        <div>
          <h2>🔥 Popular Menu</h2>
          <p>Choose your favorite food</p>
        </div>
      </div>

      {isLoading && <p className="state-msg">Loading menu…</p>}

      {!isLoading && error && (
        <p className="state-msg state-msg--error">
          Couldn't load menu: {error}
        </p>
      )}

      {!isLoading && !error && foods.length === 0 && (
        <p className="state-msg">No items in this category yet.</p>
      )}

      {!isLoading && !error && foods.length > 0 && (
        <div className="menu-grid">
          {foods.map((food) => (
            <FoodCard
              key={food.id}
              food={food}
              initialFavoriteId={favoriteMap[food.id]}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default memo(MenuCard);
