import { useState } from "react";
import Sidebarr from "../Sidbar/Sidebarr";
import Banner from "../Banners/Banner";
import MenuCard from "../MenuCard/MenuCard";
import "./Home.css";
import Promotion from "../Promotions/Promotion";

const Home = () => {
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  return (
    <div className="home">
      <Sidebarr
        activeId={activeCategoryId}
        onSelectCategory={setActiveCategoryId}
      />

      <div className="home-content">
        <Banner />
        <MenuCard activeCategoryId={activeCategoryId} />
      </div>
    </div>
  );
};

export default Home;
