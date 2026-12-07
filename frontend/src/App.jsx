import React, { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Products from "./components/Products/Products";
import TopCategory from "./components/TopCategory/TopCategory";
import Banner from "./components/Banner/Banner";
import Subscribe from "./components/Subscribe/Subscribe";
import Footer from "./components/Footer/Footer";
import Popup from "./components/Popup/Popup";
import { CartProvider, useCart } from "./context/CartContext";
import { ProductProvider } from "./context/ProductContext";
import AdminOrders from "./components/Admin/AdminOrders";
import AdminProducts from "./components/Admin/AdminProducts";
import Account from "./components/Account/Account";
import AccountOrders from "./components/Account/AccountOrders";
import PasswordReset from "./components/Account/PasswordReset";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

/* Navbar components */

import Allproducts from "./components/Products/Allproducts";
import Tshirts from "./components/Products/Tshirts";
import Plushies from "./components/Products/Plushies";
import Accessories from "./components/Products/Accessories";

/* =================================
   SCROLL TO TOP ON PAGE CHANGE
================================= */

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const elementId = hash.substring(1);

      // Wait for the page to render before scrolling
      setTimeout(() => {
        document.getElementById(elementId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [pathname, hash]);

  return null;
};

/* =================================
   HOME PAGE
================================= */

const Home = ({ handleOrderPopup }) => {
  return (
    <>
      {/* <Hero handleOrderPopup={handleOrderPopup} /> */}
      <Hero />

      <Products />

      <section id="top-category"className="topcategory-transition">
        <TopCategory />
      </section>
      
      <section id="banner-section">
      <Banner />
      </section>

      <Subscribe />
    </>
  );
};

/* =================================
   COLLECTION PAGE
================================= */

const CollectionPage = ({ title, description }) => {
  return (
    <section className="min-h-[70vh] bg-[#171717] text-white py-20 px-5 sm:px-10">
      <div className="max-w-7xl mx-auto text-center">
        <p className="text-green-400 font-minecraftia text-xs tracking-widest mb-4">
          MC MERCH COLLECTION
        </p>

        <h1 className="text-3xl sm:text-5xl font-minecraft mb-6">{title}</h1>

        <p className="max-w-2xl mx-auto text-gray-300 leading-relaxed">
          {description}
        </p>

        <div className="mt-12 border border-white/10 bg-black/30 rounded-lg p-8">
          <p className="text-gray-400">
            Products for this collection will appear here.
          </p>
        </div>
      </div>
    </section>
  );
};

/* =================================
   404 PAGE
================================= */

const NotFound = () => {
  return (
    <section className="min-h-[70vh] bg-[#171717] text-white flex flex-col items-center justify-center text-center px-5">
      <h1 className="text-5xl sm:text-7xl font-minecraft text-green-400 mb-6">
        404
      </h1>

      <h2 className="text-2xl sm:text-3xl font-bold mb-4">
        You wandered too far!
      </h2>

      <p className="text-gray-400 mb-8">
        This page doesn't exist in our world.
      </p>

      <Link
        to="/"
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-md font-bold transition"
      >
        Return Home
      </Link>
    </section>
  );
};

/* =================================
   MAIN APP CONTENT
================================= */

const AppContent = () => {
  const [orderPopup, setOrderPopup] = useState(false);
  const cart = useCart();
  const handleOrderPopup = () => setOrderPopup(true);

  return (
    <>
      <ScrollToTop />

      {/* Shared Navbar */}
      <Navbar handleOrderPopup={handleOrderPopup} />

      {/* Page Routes */}
      <Routes>
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/orders" element={<AccountOrders />} />
        <Route path="/reset-password" element={<PasswordReset />} />
        {/* Home */}
        <Route
          path="/"
          element={<Home handleOrderPopup={handleOrderPopup} />}
        />

        {/* All Products */}
        {/* <Route
          path="/products"
          element={<Products />}
        /> */}

        {/* <Route
          path="/products/all-products"
          element={
            <CollectionPage
              title="All Minecraft Products"
              description="Explore our entire collection of Minecraft merchandise, from apparel to collectibles."
            />
          }
        /> */}

        <Route path="/products" element={<Allproducts />} />

        {/* T-Shirts */}

        <Route path="/products/t-shirts" element={<Tshirts />} />
        {/* <Route
          path="/products/t-shirts"
          element={
            <CollectionPage
              title="Minecraft T-Shirts"
              description="Wear your favorite Minecraft characters, mobs, and block-inspired designs."
            />
          }
        /> */}

        {/* Plushies */}

        <Route path="/products/plushies" element={<Plushies />} />
        {/* <Route
          path="/products/plushies"
          element={
            <CollectionPage
              title="Minecraft Plushies"
              description="Bring your favorite Minecraft mobs into your world with our soft and collectible plushies."
            />
          }
        /> */}

        {/* Accessories */}

        <Route path="/products/accessories" element={<Accessories />} />
        {/* <Route
          path="/products/accessories"
          element={
            <CollectionPage
              title="Minecraft Accessories"
              description="Complete your inventory with Minecraft-inspired accessories and everyday essentials."
            />
          }
        /> */}

        {/* Christmas */}
        <Route
          path="/holidays/christmas"
          element={
            <CollectionPage
              title="Christmas Collection"
              description="Celebrate the holidays with festive Minecraft merchandise and seasonal favorites."
            />
          }
        />

        {/* Halloween */}
        <Route
          path="/holidays/halloween"
          element={
            <CollectionPage
              title="Halloween Collection"
              description="Discover spooky Minecraft merchandise inspired by the darker side of the blocky world."
            />
          }
        />

        {/* Easter */}
        <Route
          path="/holidays/easter"
          element={
            <CollectionPage
              title="Easter Collection"
              description="Explore colorful Minecraft merchandise for your Easter adventures."
            />
          }
        />

        {/* Unknown URL */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Shared Footer */}
      <Footer />

      {/* Shared Order Popup */}
      <Popup orderPopup={orderPopup} setOrderPopup={setOrderPopup} cart={cart} />
    </>
  );
};

/* =================================
   APP ROUTER
================================= */

const App = () => {
  return (
    <CartProvider>
      <ProductProvider>
        <BrowserRouter>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </BrowserRouter>
      </ProductProvider>
    </CartProvider>
  );
};

export default App;
