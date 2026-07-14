import { useState } from "react";
import Sidebarr from "../Sidbar/Sidebarr";
import Promotion from "../Promotions/Promotion";
import "../Home/Home.css";

const PromotionPage = () => {
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  return (
    <div className="home">
      <Sidebarr
        activeId={activeCategoryId}
        onSelectCategory={setActiveCategoryId}
        isPromoFilterActive={true} // ✅ បន្ថែម
      />

      <div className="home-content">
        <Promotion activeCategoryId={activeCategoryId} /> {/* ✅ បន្ថែម */}
      </div>
    </div>
  );
};

export default PromotionPage;
