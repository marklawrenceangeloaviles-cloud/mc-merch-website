import React from "react";
import TCimage1 from "../../assets/TCMerch/TC1.png";
import TCimage2 from "../../assets/TCMerch/TCMerch5.png";
import TCimage3 from "../../assets/TCMerch/TCMerch4.png";
import Creeper from "../../assets/Mossy-Creeper.png";
import { Link } from "react-router-dom";

const ProductsData = [
  {
    id: 1,
    img: TCimage1,
    title: "Best Sellers",
    description: "''Discover Our Fan favorites''",
  },
  {
    id: 2,
    img: TCimage2,
    title: "Limited Edition",
    description: "''Explore Exclusive Collections''",
  },
  {
    id: 3,
    img: TCimage3,
    title: "Holiday Collections",
    description: "''Celebrate Every Season''",
  },
];

const TopCategory = () => {
  return (
    <div>
      <div className="container max-w-full pb-16">
        {/* Header Section */}
        <div className="bg-black w-full py-8 text-center mb-24 mx-auto">
          <p data-aos="fade-up" className="text-sm text-amber-900">
            From fan-favorite merchandise to exciting new arrivals, discover
            everything you need to bring your Minecraft world to life.
          </p>
        </div>
        {/* Main Grid Section */}
        <div className="px-15 grid grid-cols-1 md:grid-cols-3 md:grid-rows-1 gap-10">
          {ProductsData.map((data) => (
            <div
              key={data.id}
              className={`group relative overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-300 ${data.id === 3 ? "md:col-span-2" : ""}
                h-70 md:h-full
            `}
            >
              {/* image section */}
              <img
                src={data.img}
                alt={data.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              {/* Green Overlay */}
              <div className="absolute inset-0 bg-green-700/20 group-hover:bg-green-700/30 transition-all duration-300"></div>
              {/* Category Details */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-5">
                {/* Title and Description Layer */}

                <div className="group-hover:opacity-0">
                  <h2 className="font-mlacraft text-2xl md:text-3xl text-red-800 text-shadow-lg [text-stroke:1px_white] [-webkit-text-stroke:0.5px_white]">
                    {data.title}
                  </h2>

                  <p className="text-white text-sm mt-2 drop-shadow-md">
                    {data.description}
                  </p>
                </div>
                {/* Shop Now Button */}
                {data.id === 1 ? (
                <Link
                  to="/products#best-sellers"
                  className="absolute opacity-0 group-hover:opacity-100 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:tranlate-y-0 transition-all text-white underline underline-offset-1 hover:text-amber-300 cursor-pointer"
                  >
                    Shop Now
                  </Link>
                ) : data.id === 2 ? (
                <Link
                  to="/products#limited-edition"
                  className="absolute opacity-0 group-hover:opacity-100 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group-hover:tranlate-y-0 transition-all text-white underline underline-offset-1 hover:text-amber-300 cursor-pointer"

                  >
                    Shop Now
                  </Link>
                ) : (
                <button className="absolute opacity-0 group-hover:opacity-100 group-hover:tranlate-y-0 transition-all text-white underline underline-offset-1 hover:text-amber-300 cursor-pointer">
                  Shop Now
                </button>
                )}
              </div>
            </div>
          ))}

          {/* Right Side Section */}
          <div className="md:col-start-3 md:row-start-1 md:row-span-2 flex flex-col justify-center items-start pt-0 pl:0 text-center">
            {/* Creeper Section */}

            <img
              data-aos="fade-left"
              data-aos-duration="600"
              data-aos-once="true"
              data-aos-offset="-300"
              src={Creeper}
              className="hidden md:block w-full max-w-80 h-100 object-contain translate-x-7 -translate-y-77.5"
            ></img>
            
            {/* Text Content */}
            <div className="w-full flex flex-col items-center text-center">

            <h1 
            className="font-mlacraftAlt bg-linear-to-br from-green-600 to bg-amber-900 bg-clip-text text-transparent text-3xl md:text-4xl leading-relaxed md:translate-x-2 md:-translate-y-65"
            data-aos="fade-right"
              data-aos-duration="1000"
              data-aos-delay="0"
              data-aos-once="true"
              data-aos-offset="-300"
            >
              YOUR NEXT
              <br />
              ADVENTURE
              <br />
              STARTS
              <br />
              HERE!
            </h1>

            <p
              className="font-minecraftia text-md sm:text-sm leading-loose pt-2 pb-0 md:pb-2 md:translate-x-2 md:-translate-y-66"
              data-aos="fade-up"
              data-aos-duration="500"
              data-aos-delay="0"
              data-aos-anchor-placement="center-bottom"
              data-aos-once="true"
              data-aos-offset="-300"
            >
              From I conic Minecraft favorites to exclusive collectibles,
              discover merchandise that brings your blocky world to life!
            </p>

            <Link
              to="/products"
              className="bg-linear-to-r text-xl from-green-600 to-amber-900 text-white px-3 py-3 rounded-2xl mt-6 hover:scale-105 transition-transform duration-300 font-mlacraft md:translate-x-2 md:-translate-y-69"
              data-aos="zoom-in"
              data-aos-duration="500"
              data-aos-once="true"
              data-aos-offset="-300"
            >
              Explore Products
            </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopCategory;
