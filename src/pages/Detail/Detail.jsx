import { memo, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaHeart, FaShoppingCart, FaArrowLeft } from "react-icons/fa";
import api from "../../services/Api";
import { addToCart } from "../../utils/cart";
import "./Detail.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/");
const FALLBACK_IMAGE = "/images/placeholder.png";

const resolveImageSrc = (image) => {
  if (!image) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return image;
  return `${BASE_URL}${image}`;
};

// Same robust promotion logic used on Menu/Promotion/Productss pages.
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

const calculateDiscountedPrice = (price, promotion) => {
  if (!promotion) return price;
  const discountValue = parseFloat(promotion.discount_value || 0);
  if (promotion.type === "percentage") {
    return price * (1 - discountValue / 100);
  }
  return Math.max(0, price - discountValue);
};

const Detail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [qty, setQty] = useState(1);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState(null);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/products/${id}`);
        const data = res.data?.data || res.data?.product || res.data;
        if (!cancelled) {
          setProduct(data);
          const variants =
            data?.product_variants || data?.productVariants || [];
          setSelectedVariantId(variants[0]?.id ?? null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "This product could not be found."
              : err.response?.data?.message || "Failed to load product.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const loadFavoriteStatus = async () => {
      try {
        const res = await api.get("/favorites");
        const list = Array.isArray(res.data) ? res.data : res.data.data || [];
        const match = list.find((f) => String(f.product_id) === String(id));
        if (!cancelled && match) {
          setIsFavorite(true);
          setFavoriteId(match.id);
        }
      } catch (err) {
        // Not logged in — leave favorite state as false.
      }
    };

    loadProduct();
    loadFavoriteStatus();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const variants = product?.product_variants || product?.productVariants || [];
  const promotions =
    product?.promotions ||
    product?.promotion ||
    product?.product_promotions ||
    [];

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
    if (!product || outOfStock) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      name: selectedVariant?.size
        ? `${product.name} (${selectedVariant.size})`
        : product.name,
      image: product.image,
      price: discountedPrice,
      qty,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const toggleFavorite = async () => {
    if (!product || favoriteLoading) return;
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
        const res = await api.post("/favorites", { product_id: product.id });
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

  if (loading) {
    return (
      <div className="detail-page">
        <p className="detail-state">Loading product…</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="detail-page">
        <p className="detail-state detail-state--error">
          {error || "Product not found."}
        </p>
        <button className="back-link" onClick={() => navigate(-1)}>
          <FaArrowLeft /> Go back
        </button>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <button className="back-link" onClick={() => navigate(-1)}>
        <FaArrowLeft /> Back
      </button>

      <div className="detail-grid">
        <div className="detail-image-wrap">
          <img
            src={resolveImageSrc(product.image)}
            alt={product.name}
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
        </div>

        <div className="detail-info">
          <div className="detail-info-header">
            <h1>{product.name}</h1>
            <button
              className={`favorite-btn ${isFavorite ? "active" : ""}`}
              onClick={toggleFavorite}
              disabled={favoriteLoading}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <FaHeart />
            </button>
          </div>

          {product.category?.name && (
            <p className="detail-category">{product.category.name}</p>
          )}

          {product.description && (
            <p className="detail-description">{product.description}</p>
          )}

          {variants.length > 1 && (
            <div className="detail-variant-row">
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
          )}

          <div className="detail-price-row">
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
              <span className="discounted-price">
                ${originalPrice.toFixed(2)}
              </span>
            )}
            {outOfStock && <span className="out-of-stock">Out of stock</span>}
          </div>

          <div className="detail-actions">
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>
                −
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)}>+</button>
            </div>

            <button
              className="add-to-cart-btn"
              disabled={outOfStock}
              onClick={handleAddToCart}
            >
              <FaShoppingCart /> {justAdded ? "Added!" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(Detail);
