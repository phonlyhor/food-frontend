import { memo, useState, useEffect } from "react";
import Api from "../../services/Api"; // 👈 ពិនិត្យមើល Path ឱ្យត្រឹមត្រូវ
import "./Banner.css";

const BASE_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "/storage/"); // Adjust this to match your Laravel storage path

const Banner = () => {
  const [banners, setBanners] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await Api.get("/banners");

        if (
          response.data &&
          response.data.status === 200 &&
          response.data.banners
        ) {
          setBanners(response.data.banners);
        }
      } catch (error) {
        console.error("Error fetching banner data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanners();
  }, []);

  // Loop រៀងរាល់ 4 វិនាទី
  useEffect(() => {
    if (banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [banners]);

  if (loading) {
    return <div className="banner-loading">Loading banners...</div>;
  }

  if (banners.length === 0) {
    return <div className="banner-empty">No active banners available.</div>;
  }

  return (
    <section className="banner">
      <div
        className="banner-track"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner, i) => {
          const imageUrl = banner?.image?.startsWith("http")
            ? banner.image
            : `${BASE_URL}${banner?.image}`;

          return (
            <div className="banner-slide" key={banner.id ?? i}>
              <img src={imageUrl} alt={banner?.title || "Banner"} />
            </div>
          );
        })}
      </div>

      {banners.length > 1 && (
        <div className="banner-dots">
          {banners.map((banner, i) => (
            <span
              key={banner.id ?? i}
              className={`banner-dot ${i === currentIndex ? "active" : ""}`}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default memo(Banner);
