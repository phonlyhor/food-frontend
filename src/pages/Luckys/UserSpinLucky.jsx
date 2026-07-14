import { useEffect, useMemo, useRef, useState } from "react";
import { FaGift, FaHistory, FaTrophy, FaStar } from "react-icons/fa";
import Api from "../../services/Api";
import "./UserSpinLucky.css";
import { addToCart } from "../../utils/cart";

const apiBase = Api.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

const resolveProfilePicture = (path) => {
  if (!path) return null;

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }

  const normalized = path.replace(/^\/+/, "");
  const relative = normalized.startsWith("storage/")
    ? normalized
    : `storage/${normalized}`;

  return `${backendBase}/${relative}`;
};

// Premium visual segment colors (curated palette)
const SEGMENT_COLORS = [
  "#FF3366", // Neon Coral
  "#33CCFF", // Neon Teal
  "#FF9933", // Orange Glow
  "#9933FF", // Neon Violet
  "#33FF99", // Mint Green
  "#FFCC00", // Bright Yellow
  "#FF33CC", // Pink Hot
  "#0066FF", // Royal Blue
];

const UserSpinLucky = () => {
  const [prizes, setPrizes] = useState([]);
  const [canSpin, setCanSpin] = useState(true);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const [user, setUser] = useState(null);
  const [spinsLeft, setSpinsLeft] = useState(0);

  const [rotation, setRotation] = useState(0);
  const wheelRef = useRef(null);

  useEffect(() => {
    loadPrizes();
    loadStatus();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await Api.get("/user");
      setUser(res.data?.data || res.data);
    } catch (err) {
      console.error("Failed to load user profile in lucky spin", err);
    }
  };

  const loadPrizes = async () => {
    setLoading(true);
    try {
      const res = await Api.get("/prizes");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setPrizes(list);
      setError(null);
    } catch (err) {
      console.error("Load Prizes Error:", err);
      setError("Failed to load prizes.");
    } finally {
      setLoading(false);
    }
  };

  const loadStatus = async () => {
    try {
      const res = await Api.get("/spin/status");
      setCanSpin(!!res.data?.can_spin);
      const spins = res.data?.spins_left || 0;
      setSpinsLeft(spins);
      window.dispatchEvent(new CustomEvent("spin-count-changed", { detail: spins }));
      if (res.data && !res.data.can_spin && res.data.message) {
        setError(res.data.message);
      } else {
        setError(null);
      }
    } catch (err) {
      console.error("Status Error:", err.response?.data || err);
      setCanSpin(false);
      setSpinsLeft(0);
      window.dispatchEvent(new CustomEvent("spin-count-changed", { detail: 0 }));
    }
  };

  const loadHistory = async () => {
    try {
      const res = await Api.get("/spin/history");
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setHistory(list);
    } catch (err) {
      console.error("History Error:", err);
    }
  };

  const segmentAngle = useMemo(
    () => (prizes.length > 0 ? 360 / prizes.length : 0),
    [prizes],
  );

  const handleSpin = async () => {
    if (spinning || !canSpin || prizes.length === 0) return;

    setSpinning(true);
    setError(null);
    setResult(null);

    try {
      const res = await Api.post("/spin");
      const { won, prize, message } = res.data;

      let targetIndex = 0;
      if (won && prize) {
        const idx = prizes.findIndex((p) => p.id === prize.id);
        targetIndex = idx >= 0 ? idx : 0;
      } else {
        targetIndex = Math.floor(Math.random() * prizes.length);
      }

      // Calculate matching rotation coordinates
      const targetAngle = 360 - (targetIndex * segmentAngle + segmentAngle / 2);
      const fullSpins = 6 * 360; // 6 spins for extra suspense
      const newRotation = rotation + fullSpins + targetAngle - (rotation % 360);

      setRotation(newRotation);

      setTimeout(async () => {
        setResult({ won, prize, message });
        setCanSpin(false);
        setSpinning(false);

        // If the won prize is a product type, fetch its details and automatically add to cart for $0.00
        if (won && prize?.prize_type === "product" && prize?.prize_value) {
          try {
            const prodRes = await Api.get("/products");
            const allProducts = Array.isArray(prodRes.data) ? prodRes.data : prodRes.data.data || [];
            const matchedProduct = allProducts.find(p => p.id.toString() === prize.prize_value.toString());
            
            if (matchedProduct) {
              const variantId = matchedProduct.product_variants?.[0]?.id || matchedProduct.productVariants?.[0]?.id || null;
              addToCart({
                productId: matchedProduct.id,
                variantId: variantId,
                name: `${matchedProduct.name} (LUCKY DRAW FREE)`,
                image: matchedProduct.image,
                price: 0.00,
                qty: 1
              });
            }
          } catch (err) {
            console.error("Failed to auto-add free product to cart", err);
          }
        }

        setSpinsLeft((prev) => {
          const next = Math.max(0, prev - 1);
          window.dispatchEvent(new CustomEvent("spin-count-changed", { detail: next }));
          return next;
        });
        loadHistory();
      }, 4500);
    } catch (err) {
      console.error("Spin Error:", err.response?.data || err);
      setSpinning(false);
      setCanSpin(false);
      setError(err.response?.data?.message || "Something went wrong.");
    }
  };

  // Generate 16 flashing dots absolute coordinates around the wheel rim
  const rimDots = useMemo(() => {
    return Array.from({ length: 16 }).map((_, i) => {
      const angle = (i * 360) / 16;
      const x = 50 + 47.5 * Math.cos((angle * Math.PI) / 180);
      const y = 50 + 47.5 * Math.sin((angle * Math.PI) / 180);
      return { x, y, delay: (i % 2) * 0.4 };
    });
  }, []);

  return (
    <div className="lucky-draws-page-container">
      {/* Premium Header Banner */}
      <div className="lucky-draws-hero-banner">
        <div className="banner-glow-effect"></div>
        <div className="hero-text-content">
          <h1>LiiHorr <span>Lucky Spin</span></h1>
          <p>Complete orders between $5 and $10 to get spins and win exciting food vouchers!</p>
          <button className="history-btn-premium" onClick={() => { setShowHistory(true); loadHistory(); }}>
            <FaHistory /> Spin Logs
          </button>
        </div>
      </div>

      <div className="lucky-draws-split-layout">
        {/* Left Side: The Glowing Casino Wheel */}
        <div className="lucky-wheel-panel">
          {loading ? (
            <div className="wheel-placeholder-loading">
              <FaSpinner className="spin-loader-icon" />
              <p>Preparing prizes...</p>
            </div>
          ) : prizes.length === 0 ? (
            <div className="wheel-placeholder-empty">
              <p>No prizes active in the machine.</p>
            </div>
          ) : (
            <div className="casino-wheel-wrapper">
              <div className="wheel-glow-ring"></div>
              
              {/* Golden Outer Rim */}
              <div className="casino-wheel-outer-rim">
                {/* Flashing Dots */}
                {rimDots.map((dot, idx) => (
                  <span
                    key={idx}
                    className="rim-dot-flasher"
                    style={{
                      left: `${dot.x}%`,
                      top: `${dot.y}%`,
                      animationDelay: `${dot.delay}s`,
                    }}
                  ></span>
                ))}
              </div>

              {/* Arrow Indicator Pointer */}
              <div className="casino-wheel-pointer">
                <svg viewBox="0 0 30 40">
                  <path d="M 15 0 L 30 15 L 20 15 L 20 40 L 10 40 L 10 15 L 0 15 Z" fill="#FFCC00" filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.3))" />
                </svg>
              </div>

              {/* The Spinning Core */}
              <div
                className="casino-wheel-core"
                ref={wheelRef}
                style={{ transform: `rotate(${rotation}deg)` }}
              >
                {prizes.map((prize, i) => {
                  const angle = i * segmentAngle;
                  const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
                  
                  // Compute dynamic divider lines
                  return (
                    <div
                      key={prize.id}
                      className="casino-segment"
                      style={{
                        transform: `rotate(${angle}deg)`,
                        "--seg-angle": `${segmentAngle}deg`,
                        background: color,
                      }}
                    >
                      <div 
                        className="segment-text-label" 
                        style={{ transform: `rotate(${segmentAngle / 2}deg)` }}
                      >
                        <FaStar className="segment-star-decor" />
                        <span className="segment-name-span">{prize.name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Metallic Golden Hub Button */}
              <div className="casino-wheel-hub">
                <button
                  className={`casino-hub-spin-button ${spinning ? "spinning" : ""} ${!canSpin ? "disabled" : ""}`}
                  disabled={spinning || !canSpin}
                  onClick={handleSpin}
                >
                  {spinning ? "វិល..." : "GO!"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Profile & Limits Detail Panel */}
        <div className="lucky-info-sidebar">
          {/* Glassmorphic User Profile Info */}
          {user && (
            <div className="premium-user-spin-card">
              <div className="premium-user-banner">
                <FaTrophy className="banner-trophy-decor" />
                <span>MEMBER PROFILE</span>
              </div>
              <div className="premium-user-body">
                <div className="premium-avatar-box">
                  {user.profile_picture ? (
                    <img
                      src={resolveProfilePicture(user.profile_picture)}
                      alt={user.name}
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                  ) : (
                    <span className="avatar-letter">{user.name ? user.name[0].toUpperCase() : "U"}</span>
                  )}
                </div>
                <div className="premium-identity">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                </div>
              </div>
              <div className="premium-spins-indicator">
                <div className="spin-number-glow">{spinsLeft}</div>
                <div className="spin-number-label">SPINS AVAILABLE TODAY</div>
              </div>
            </div>
          )}

          {/* Validation Limits & Warning Board */}
          <div className="spin-rules-card">
            <h3><FaGift /> Rewards Program</h3>
            {error ? (
              <div className="spin-error-message-box">
                <p>{error}</p>
              </div>
            ) : (
              <div className="spin-status-message-box success">
                <p>Congratulations! You are eligible to spin the wheel.</p>
              </div>
            )}
            <ul className="spin-rules-list">
              <li>
                <span className="bullet-number">1</span>
                <p>Every day, you are given <strong>1 free spin</strong> by default to try your luck.</p>
              </li>
              <li>
                <span className="bullet-number">2</span>
                <p>Complete any order of <strong>$5.00 or more</strong> to earn an additional spin quota instantly.</p>
              </li>
              <li>
                <span className="bullet-number">3</span>
                <p>You can spin as many times as you have available spin quotas!</p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Celebratory Winner Modal */}
      {result && (
        <div className="celebration-overlay" onClick={() => setResult(null)}>
          <div className="celebration-modal" onClick={(e) => e.stopPropagation()}>
            <div className="winner-sparkles"></div>
            <h3>{result.won ? "CONGRATULATIONS!" : "SO CLOSE!"}</h3>
            
            <div className="winner-prize-display">
              <div className="trophy-badge-container">
                <FaTrophy className="modal-trophy-icon animate-bounce" />
              </div>
              {result.won && result.prize ? (
                <h2 className="prize-title">{result.prize.name}</h2>
              ) : (
                <h2 className="prize-title no-win">Try Again Next Time!</h2>
              )}
            </div>
            
            {result.won && result.prize?.prize_type === 'coupon' && result.prize?.prize_value && (
              <div className="winner-coupon-box">
                <p className="coupon-box-title">VOUCHER CODE</p>
                <div className="coupon-box-code">{result.prize.prize_value}</div>
              </div>
            )}

            <p className="modal-result-msg">{result.message}</p>
            <button className="close-winner-modal-btn" onClick={() => setResult(null)}>
              CONTINUE PLAYING
            </button>
          </div>
        </div>
      )}

      {/* Spin History Modal */}
      {showHistory && (
        <div className="premium-history-overlay" onClick={() => setShowHistory(false)}>
          <div className="premium-history-card" onClick={(e) => e.stopPropagation()}>
            <div className="premium-history-header">
              <h3><FaHistory /> Spin Activity Logs</h3>
              <button className="close-history-btn" onClick={() => setShowHistory(false)}>&times;</button>
            </div>
            <div className="premium-history-body">
              {history.length === 0 ? (
                <div className="empty-history-logs">
                  <p>No activity logs recorded yet.</p>
                </div>
              ) : (
                <div className="history-logs-table-wrapper">
                  <table className="history-logs-table">
                    <thead>
                      <tr>
                        <th>Date spun</th>
                        <th>Prize won</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => (
                        <tr key={h.id}>
                          <td>{new Date(h.spun_at || h.created_at).toLocaleString()}</td>
                          <td>
                             <div className="history-prize-tag-container">
                               <span className={`history-prize-tag ${h.spin_prize?.prize_type === 'none' ? "no-win" : "win"}`}>
                                 {h.spin_prize ? h.spin_prize.name : "Better luck next time!"}
                               </span>
                               {h.spin_prize?.prize_type === 'coupon' && h.spin_prize?.prize_value && (
                                 <span className="history-coupon-code-badge">
                                   Code: <strong>{h.spin_prize.prize_value}</strong>
                                 </span>
                               )}
                             </div>
                           </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Loader Icon Component
const FaSpinner = ({ className }) => (
  <svg className={className} viewBox="0 0 512 512" fill="currentColor">
    <path d="M304 48c0 26.51-21.49 48-48 48s-48-21.49-48-48 21.49-48 48-48 48 21.49 48 48zm-48 368c-26.51 0-48 21.49-48 48s21.49 48 48 48 48-21.49 48-48-21.49-48-48-48zm208-160c-26.51 0-48 21.49-48 48s21.49 48 48 48 48-21.49 48-48-21.49-48-48-48zM96 256c0-26.51-21.49-48-48-48S0 229.49 0 256s21.49 48 48 48 48-21.49 48-48zm314.16-146.16c-18.74-18.74-49.14-18.74-67.88 0s-18.74 49.14 0 67.88 49.14 18.74 67.88 0 18.74-49.14 0-67.88zM170.88 341.12c-18.74-18.74-49.14-18.74-67.88 0s-18.74 49.14 0 67.88 49.14 18.74 67.88 0 18.74-49.14 0-67.88zm226.28 0c18.74-18.74 18.74-49.14 0-67.88s-49.14-18.74-67.88 0-18.74 49.14 0 67.88 49.14 18.74 67.88 0zM103 170.88c18.74-18.74 18.74-49.14 0-67.88s-49.14-18.74-67.88 0-18.74 49.14 0 67.88 49.14 18.74 67.88 0z" />
  </svg>
);

export default UserSpinLucky;
