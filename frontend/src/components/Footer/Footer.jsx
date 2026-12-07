import React from "react";
import { Link } from "react-router-dom";
import footerlogo from "../../assets/logo.png";

import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaLocationArrow,
  FaMobileAlt,
} from "react-icons/fa";

const QuickLinks = [
  {
    title: "Home",
    link: "/",
  },
  {
    title: "Shop All",
    link: "/products",
  },
  {
    title: "New Arrivals",
    link: "/products#limited-edition",
  },
  {
    title: "T-Shirts",
    link: "/products/t-shirts",
  },
];

const SupportLinks = [
  {
    title: "Contact Us",
    link: "tel:+639628093650",
  },
];

const Footer = () => {
  return (
    <footer className="w-full bg-white text-black">

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-16">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Company Details */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-minecraft mb-4 flex items-center gap-3 bg-linear-to-l from-green-600 to-amber-900 bg-clip-text text-transparent">
              <img
                src={footerlogo}
                alt="MC Merch Logo"
                className="max-h-12"
              />
              MC MERCH
            </h1>

            <p className="text-gray-700 leading-7">
              Your favorite Minecraft-inspired merchandise, crafted for
              every adventurer. Gear up and bring your blocky world to life!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-5">
              Quick Links
            </h2>

            <ul className="flex flex-col gap-3">
              {QuickLinks.map((link) => (
                <li key={link.title}>
                  <Link
                    to={link.link}
                    className="text-gray-700 hover:text-green-700 hover:translate-x-1 inline-block transition duration-300"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-5">
              Customer Support
            </h2>

            <ul className="flex flex-col gap-3">
              {SupportLinks.map((link) => (
                <li key={link.title}>
                  <a
                    href={link.link}
                    className="text-gray-700 hover:text-green-700 hover:translate-x-1 inline-block transition duration-300"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links & Contact */}
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-5">
              Follow Our Adventures
            </h2>

            {/* Social Icons */}
            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/lawrence_angelo0104/"
                aria-label="Instagram"
                className="text-2xl hover:text-green-700 hover:-translate-y-1 transition duration-300"
              >
                <FaInstagram />
              </a>

              <a
                href="https://www.facebook.com/mark.angelo.998269/"
                aria-label="Facebook"
                className="text-2xl hover:text-green-700 hover:-translate-y-1 transition duration-300"
              >
                <FaFacebook />
              </a>

              <a
                href="https://www.linkedin.com/in/mlaaviles"
                aria-label="LinkedIn"
                className="text-2xl hover:text-green-700 hover:-translate-y-1 transition duration-300"
              >
                <FaLinkedin />
              </a>
            </div>

            {/* Contact Information */}
            <div className="flex flex-col gap-4 mt-6">

              <div className="flex items-start gap-3">
                <FaLocationArrow className="mt-1 shrink-0" />
                <p className="text-gray-700">
                  Quezon City, Philippines
                </p>
              </div>

              <div className="flex items-center gap-3">
                <FaMobileAlt className="shrink-0" />
                <p className="text-gray-700">
                  +63 962 809 3650
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-gray-300">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5 flex flex-col sm:flex-row justify-between items-center gap-3">

          <p className="text-sm text-gray-600 text-center">
            © 2026 MC MERCH. All rights reserved.
          </p>

          <p className="text-sm text-gray-600 text-center">
            Crafted with passion, delivered to your inventory.
          </p>

        </div>
      </div>

    </footer>
  );
};

export default Footer;
