import { useState } from "react";

import Productss from "../Product/Productss";
import Sidebarr from "../Sidbar/Sidebarr";
import "../Home/Home.css";

const ProductPage = () => {
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  return (
    <div className="home">
      <Sidebarr
        activeId={activeCategoryId}
        onSelectCategory={setActiveCategoryId}
      />

      <div className="home-content">
        <Productss activeCategoryId={activeCategoryId} />
      </div>
    </div>
  );
};

export default ProductPage;
