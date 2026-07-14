import { memo, useEffect, useState } from "react";
import {
  FaHamburger,
  FaCoffee,
  FaPizzaSlice,
  FaIceCream,
  FaDrumstickBite,
  FaGift,
} from "react-icons/fa";
import { GiFrenchFries } from "react-icons/gi";
import "./Sidebar.css";
import api from "../../services/Api";

const ICONS = {
  all: <FaHamburger />,
  coffee: <FaCoffee />,
  burger: <FaHamburger />,
  pizza: <FaPizzaSlice />,
  dessert: <FaIceCream />,
  snacks: <GiFrenchFries />,
  chicken: <FaDrumstickBite />,
  combo: <FaGift />,
};

// 1. Added `isPromoFilterActive` prop from parent component
const Sidebarr = ({
  activeId,
  onSelectCategory,
  isPromoFilterActive = false,
}) => {
  const [rawData, setRawData] = useState({ categories: [], products: [] });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data once on mount
  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [categoriesRes, productsRes] = await Promise.all([
          api.get("/categories"),
          api.get("/products"),
        ]);

        const unwrap = (payload, key) =>
          Array.isArray(payload)
            ? payload
            : payload?.data || payload?.[key] || [];

        const list = unwrap(categoriesRes.data, "categories");
        const products = unwrap(productsRes.data, "products");

        if (!cancelled) {
          setRawData({ categories: list, products });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || err.message);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Recalculate counts automatically whenever data OR the promotion toggle changes
  useEffect(() => {
    const { categories: list, products } = rawData;
    if (list.length === 0 && products.length === 0) return;

    // Filter products based on whether the promotion toggle is active
    const filteredProducts = isPromoFilterActive
      ? products.filter((p) => p.promotions && p.promotions.length > 0)
      : products;

    // Count the filtered items per category
    const countByCategoryId = filteredProducts.reduce((acc, product) => {
      const catId =
        product.categoryId ?? product.category_id ?? product.category;
      if (catId != null) acc[catId] = (acc[catId] || 0) + 1;
      return acc;
    }, {});

    const withCounts = list.map((item) => ({
      ...item,
      count: countByCategoryId[item.id] || 0,
    }));

    const withAll = [
      {
        id: "all",
        slug: "all",
        name: "All Menu",
        count: filteredProducts.length,
      },
      ...withCounts,
    ];

    setCategories(withAll);
  }, [rawData, isPromoFilterActive]); // Triggers calculation dynamically

  return (
    <aside className="sidebarr">
      <h2>Categories</h2>

      <div className="category-list">
        {isLoading && <p className="state-msg">Loading categories…</p>}

        {!isLoading && error && (
          <p className="state-msg state-msg--error">
            Couldn't load categories: {error}
          </p>
        )}

        {!isLoading &&
          !error &&
          categories.map((item) => (
            <div
              className={`category-item ${item.id === activeId ? "active" : ""}`}
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectCategory(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  onSelectCategory(item.id);
              }}
            >
              <div className="left">
                {ICONS[item.slug || item.name?.toLowerCase()] || (
                  <FaHamburger />
                )}
                <span>{item.name}</span>
              </div>

              <span className="count">{item.count}</span>
            </div>
          ))}
      </div>

      <div className="promo-card">
        <small>Special Promo</small>
        <h3>Get 40% OFF</h3>
        <p>For all combo menu this week!</p>
        <button>Order Now</button>
      </div>
    </aside>
  );
};

export default memo(Sidebarr);
