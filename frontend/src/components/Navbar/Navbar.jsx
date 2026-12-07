import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom"

import Logo from "../../assets/logo.png";
import NavbarBg from "../../assets/navbar-bg.jpg";
import SearchBarBG from "../../assets/DeepslateBG.png";
import { IoMdSearch } from "react-icons/io";
import { FaBars, FaCaretDown, FaCartShopping } from "react-icons/fa6";
import { IoCloseOutline } from "react-icons/io5";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";


const Menu = [
  {
    id: 1,
    name: "Home",
    link: "/",
  },
  {
    id: 2,
    name: "Products",
    link: "/products",
  },
  {
    id: 3,
    name: "T-Shirts",
    link: "/products/t-shirts",
  },
  {
    id: 4,
    name: "Plushies",
    link: "/products/plushies",
  },
  {
    id: 5,
    name: "Accessories",
    link: "/products/accessories",
  },
];


const DropdownLinks = [
  {
    id: 1,
    name: "Christmas Collection",
    link: "/holidays/christmas",
  },
  {
    id: 2,
    name: "Halloween Collection",
    link: "/holidays/halloween",
  },
  {
    id: 3,
    name: "Easter Collection",
    link: "/holidays/easter",
  },
];


const Navbar = ({handleOrderPopup}) => {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { items } = useCart();
  const { user } = useAuth();
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);
  const submitSearch = (event) => {
    event.preventDefault();
    navigate(search.trim() ? `/products?search=${encodeURIComponent(search.trim())}` : "/products");
  };

  return (
    <div className="shadow-md bg-black">
      {/* upper Navbar */}
      <div
        className="bg-cover bg-center py-3 w-full"
        style={{ backgroundImage: `url(${NavbarBg})` }}
      >
        <div className="container mx-auto max-w-full flex justify-between items-center gap-3 px-4 lg:px-20 md:px-20 sm:px-5 font-minecraft text-white">
          <div>
            <Link to ="/" className="text-2xl sm:text-3xl flex gap-2">
              <img src={Logo} alt="" className="h-10" />
              <span className="hidden sm:inline">MC Merch</span>
            </Link>
          </div>
          {/* Search bar */}
          <div className="flex justify-between items-center gap-4">
            <form onSubmit={submitSearch} className="relative group flex items-center sm:block">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                type="text"
                placeholder="Search..."
                aria-label="Search products"
                className="w-28 sm:w-50 group-hover:w-40 sm:group-hover:w-75 transition-all duration-300 rounded-full border border-gray-300 bg-cover px-2 py-1 pr-8 focus:outline-none focus:border focus:border-black text-gray font-sans"
                style={{ backgroundImage: `url(${SearchBarBG})` }}
              />
              <button type="submit" aria-label="Submit product search" className="absolute right-3 top-1/2 -translate-y-1/2"><IoMdSearch className="text-amber-900 group-hover:text-blue-600" /></button>
            </form>
            {/* order button */}
            <button
              onClick={() => handleOrderPopup()}
              aria-label={`Open cart with ${cartCount} items`}
              className="bg-linear-to-r from-green-600 to-amber-900 transition-all duration-200 text-white py-2 px-3 sm:py-1 sm:px-4 rounded-full flex items-center gap-3 group shadow-md hover:scale-105"
            >
                <span className="group-hover:block hidden transition-all duration-200">Cart</span>
              <span className="relative"><FaCartShopping className="text-xl text-white drop-shadow-sm cursor-pointer" />{cartCount > 0 && <span className="absolute -right-3 -top-2 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs text-white">{cartCount}</span>}</span>
            </button>
            <Link to="/account" className="hidden sm:inline rounded-full border border-green-500/60 px-3 py-2 text-xs text-white transition hover:bg-green-800/60" aria-label={user ? "Your account" : "Sign in or create an account"}>
              {user ? "Account" : "Sign in"}
            </Link>
            <button type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="sm:hidden rounded-full bg-black/40 p-2 text-white">
              {menuOpen ? <IoCloseOutline className="text-xl" /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>
      {/* lower Navbar */}
      <div className="flex justify-center">
        <ul className="sm:flex hidden items-center gap-4">
          {Menu.map((data) => (
            <li key={data.id}>
              <Link
                to={data.link}
                className="inline-block px-4 text-amber-900 hover:text-blue-600 duration-200"
              >
                {data.name}
              </Link>
            </li>
          ))}
          {/* Dropdown link */}
          <li className="group relative cursor-pointer">
            <span
              className="flex items-center gap-0.5 py-2 px-4 text-amber-900 hover:text-blue-600 duration-200"
            >
              Holidays
              <span>
                <FaCaretDown className="transition-all duration-200 group-hover:rotate-180" />
              </span>
            </span>
            <div className="absolute left-0 z-9999 hidden group-hover:block w-45 rounded-md bg-white p-2 text-black shadow-md">
              <ul>
                {DropdownLinks.map((data) => (
                  <li key={data.id}>
                    <Link
                      to={data.link}
                      className="block whitespace-nowrap w-full rounded-md py-1 px-2 text-amber-900 hover:text-blue-600 duration-200 hover:bg-gray-200"
                    >
                      {data.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ul>
      </div>
      {menuOpen && <nav aria-label="Mobile navigation" className="sm:hidden border-t border-white/20 bg-[#171717] px-4 py-3 text-white shadow-lg">
        <ul className="grid grid-cols-2 gap-2">
          {Menu.map((data) => <li key={data.id}><Link onClick={() => setMenuOpen(false)} to={data.link} className="block rounded-md px-3 py-2 text-amber-200 hover:bg-green-800/60">{data.name}</Link></li>)}
          <li><Link onClick={() => setMenuOpen(false)} to="/account" className="block rounded-md px-3 py-2 text-green-200 hover:bg-green-800/60">{user ? "My account" : "Sign in / Create account"}</Link></li>
          <li className="col-span-2 border-t border-white/10 pt-2"><span className="px-3 text-xs uppercase tracking-widest text-green-300">Seasonal collections</span></li>
          {DropdownLinks.map((data) => <li key={data.id}><Link onClick={() => setMenuOpen(false)} to={data.link} className="block rounded-md px-3 py-2 text-amber-100 hover:bg-green-800/60">{data.name}</Link></li>)}
        </ul>
      </nav>}
    </div>
  );
};
export default Navbar;



