import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "../Auth/Admin/Login";
import AdminLayout from "../layouts/Admin/AdminLayout";
import CustomerLayout from "../layouts/customer/CustomerLayout";
// Admin Pages
import Dashboard from "../admin/Dashboard/Dashboard";
import Categories from "../admin/Categories/Categories";
import Products from "../admin/Products/Products";
import Banners from "../admin/Banner/Banner";
import Promotions from "../admin/Promotions/Promotions";
import Coupons from "../admin/Coupons/Coupons";
import Orders from "../admin/OrderHistory/OrderHistory";
import Customers from "../admin/Customers/Customers";
import Reports from "../admin/Report/Reports";
import LuckyDraws from "../admin/Lucky-Draws/LuckyDraws";
import Event from "../admin/Event/Event";
// Customer Pages
import Home from "../pages/Home/Home";
import Register from "../Auth/Customer/Register";
import Promotion from "../pages/Promotions/Promotion";
import PromotionPage from "../pages/Promotions/PromotionPage";
import ProductPage from "../pages/Product/ProductPage";
import Logins from "../Auth/Customer/Logins";
import Protected from "../Security/Protect";
import Favorite from "../pages/Favorite/Favorite";
import Cart from "../pages/Carts/Cart";
import Checkout from "../pages/Carts/Checkout";
import MyOrders from "../pages/Carts/MyOrders";
import UserSpinLucky from "../pages/Luckys/UserSpinLucky";
import Detail from "../pages/Detail/Detail";
import Profile from "../pages/Customer/Profile";
import Settings from "../pages/Customer/Settings";

const AppRoute = () => {
  return (
    <Routes>
      {/* Login */}
      <Route path="/admin" element={<Login />} />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <Protected>
            <AdminLayout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="banners" element={<Banners />} />
        <Route path="promotions" element={<Promotions />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="orders" element={<Orders />} />
        <Route path="events" element={<Event />} />
        <Route path="customers" element={<Customers />} />
        <Route path="reports" element={<Reports />} />
        <Route path="lucky-draws" element={<LuckyDraws />} />
      </Route>

      {/* Customer */}
      <Route path="/" element={<CustomerLayout />}>
        <Route path="/customer/login" element={<Logins />} />
        <Route path="/customer/register" element={<Register />} />
        <Route index element={<Home />} />
        <Route path="promotion" element={<PromotionPage />} />
        <Route path="product" element={<ProductPage />} />
        <Route path="lucky-draws" element={<UserSpinLucky />} />
        <Route path="favorite" element={<Favorite />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="customer/orders" element={<MyOrders />} />
        <Route path="customer/profile" element={<Profile />} />
        <Route path="customer/settings" element={<Settings />} />
        <Route path="/product/:id" element={<Detail />} />
      </Route>
    </Routes>
  );
};

export default AppRoute;
