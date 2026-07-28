import { memo, useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaShoppingCart } from "react-icons/fa";
//import "./Menu.css"; // Reuse the same styles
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

    // If either date is missing/unparseable, don't treat it as active —
    // better to hide a broken promotion than show a stale discount.
    if (!startDateOnly || !endDateOnly) return false;

    return todayOnly >= startDateOnly && todayOnly <= endDateOnly;
  });

  if (activePromotions.length === 0) return null;

  return activePromotions.sort(
    (a, b) => parseFloat(b.discount_value) - parseFloat(a.discount_value),
  )[0];
};

const calculateDiscountedPrice = (price, promotion) => {
  if (!promotion) return price;
  const discountValue = parseFloat(promotion.discount_value || 0);

  if (promotion.type === "percentage") {
    return price * (1 - discountValue / 100);
  }
  return Math.max(0, price - discountValue);
};

const PromotionCard = ({ food, initialFavoriteId }) => {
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
    e.stopPropagation();
    if (favoriteLoading) return;
    setFavoriteLoading(true);

    try {
      if (isFavorite) {
        // Already favorited — remove it
        if (favoriteId) {
          await api.delete(`/favorites/${favoriteId}`);
        }
        setIsFavorite(false);
        setFavoriteId(null);
        window.dispatchEvent(new Event("favorites-changed"));
      } else {
        // Not favorited yet — add it
        const res = await api.post("/favorites", { product_id: food.id });
        setIsFavorite(true);
        setFavoriteId(res.data?.data?.id ?? null);
        window.dispatchEvent(new Event("favorites-changed"));
      }
    } catch (err) {
      // 409 = already in favorites (e.g. added from another tab) — treat as favorited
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
            🔥 {parseFloat(bestPromotion.discount_value)}% OFF
          </div>
        )}

        <button
          className={`favorite-btn ${isFavorite ? "active" : ""}`}
          onClick={toggleFavorite}
          disabled={favoriteLoading}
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
                className={`variant-chip ${v.id === selectedVariantId ? "active" : ""}`}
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
            <FaShoppingCart /> {justAdded ? "Added!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
};

const Promotion = ({ activeCategoryId = "all" }) => {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favoriteMap, setFavoriteMap] = useState({});

  useEffect(() => {
    const loadPromotedProducts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await api.get("/products");
        const allProducts = unwrap(res.data, "products");

        // Filter only products that have promotions

        setProducts(allProducts);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    };

    // Same as Menu.jsx — load saved favorites so hearts survive a refresh.
    // 401 (not logged in) or no favorites yet just leaves the map empty.
    const loadFavorites = async () => {
      try {
        const res = await api.get("/favorites");
        const list = Array.isArray(res.data) ? res.data : res.data.data || [];
        const map = {};
        list.forEach((fav) => {
          if (fav.product_id) map[fav.product_id] = fav.id;
        });
        setFavoriteMap(map);
      } catch (err) {
        setFavoriteMap({});
      }
    };

    loadPromotedProducts();
    loadFavorites();
  }, []);
  const promotedProducts = useMemo(() => {
    // យកតែ Product ដែលមាន Promotion ដែលកំពុង Active ពិតប្រាកដ (មិនផុតកំណត់)
    let result = products.filter((p) => {
      const promotions =
        p.promotions || p.promotion || p.product_promotions || [];
      return getBestPromotion(promotions) !== null;
    });

    // All Menu
    if (activeCategoryId === "all") {
      return result;
    }

    // Filter តាម Category
    return result.filter(
      (p) => Number(p.category_id) === Number(activeCategoryId),
    );
  }, [products, activeCategoryId]);

  return (
    <section className="menu">
      <div className="menu-title">
        <div>
          <h2>🎉 Special Promotions</h2>
          <p>Don't miss out on these amazing deals!</p>
        </div>
      </div>

      {isLoading && <p className="state-msg">Loading promotions…</p>}

      {!isLoading && !error && promotedProducts.length === 0 && (
        <p className="state-msg">No active promotions at the moment.</p>
      )}
      {!isLoading && !error && promotedProducts.length > 0 && (
        <div className="menu-grid">
          {promotedProducts.map((food) => (
            <PromotionCard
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

export default memo(Promotion);
