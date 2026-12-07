import React from "react";
import DappledForest from "../../assets/Dappled_Forest.png";
import Imahe1 from "../../assets/hero/Merch1.png";
import Imahe2 from "../../assets/hero/Merch2.png";
import Imahe3 from "../../assets/hero/Merch3.png";
import SliderImport from "react-slick";
import { useNavigate } from "react-router-dom";
import { IoConstruct } from "react-icons/io5";
const Slider = SliderImport.default ?? SliderImport;

const ImageList = [
  {
    id: 1,
    img: Imahe1,
    title: "Gear Up, Adventurer!",
    description:
      "Minecraft-inspired apparel and accessories. Bring your favorite blocky adventures into the real world!",
    buttonText: "Explore Collection",
    buttonAction: "scroll-category",
  },
  {
    id: 2,
    img: Imahe2,
    title: "20% Off Worldwide!",
    description:
      "Celebrate your love for Minecraft! Enjoy exclusive discounts on your favorite Minecraft-inspired merchandise. Gear up and save 20% on your next purchase!",
    buttonText: "Shop and Save",
    buttonAction: "products",
  },
  {
    id: 3,
    img: Imahe3,
    title: "Discover Your Next Adventure!",
    description:
      "Explore our latest Minecraft-inspired collection! Find your favorite designs, upgrade your style, and show off your love for Minecraft.",
    buttonText: "Discover More",
    buttonAction: "scroll-banner",
  },
];

const scrollToTopCategory = () => {
  document.getElementById("top-category").scrollIntoView({ behavior: "smooth" });
};

const Hero = ({handleOrderPopup}) => {
  const navigate = useNavigate();

  const handleHeroButton = (action) => {
    if (action === "scroll-category") {
      document.getElementById("top-category")?.scrollIntoView({ behavior: "smooth",
      });
    }

    if (action === "products") {
      navigate("/products");
    }

    if (action === "scroll-banner") {
      document.getElementById("banner-section")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  var settings = {
    dots: true,
    arrows: false,
    infinite: true,
    speed: 800,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    cssEase: "ease-in-out",
    pauseOnHover: false,
    pauseOnFocus: true,
  };

  return (
    <div
      className="relative overflow-hidden w-full min-h-125 sm:min-h-162.5 bg-cover bg-center bg-no-repeat flex justify-center items-center"
      style={{
        backgroundImage: `url(${DappledForest})`,
      }}
    >
      {/* hero section */}
      <div className="container mx-auto max-w-full pt-40 px-6 sm:px-10 md:px-16 lg:px-24 py-8">
        <Slider {...settings} className="hero-slider">
          {ImageList.map((data) => (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {/* text content section */}
                <div className="flex flex-col justify-center gap-4 pt-12 sm:pt-0 text-center sm:text-left order-2 sm:order-1 relative z-10">
                  <h1 className="text-5xl sm:text-6xl lg:text-5xl text-white font-bold">
                    {data.title}
                  </h1>
                  <p className="text-xl sm:text-2xl lg:text-xl text-white font-minecraftia pb-5">
                    {data.description}
                  </p>
                  <div>
                    <button 
                    onClick={() => handleHeroButton(data.buttonAction)}
                    className="bg-linear-to-r from-green-600 to-amber-900 hover:scale-105 duration-200 text-white font-mlacraft text-3xl px-4 py-4 rounded-2xl cursor-pointer">
                      {data.buttonText}
                    </button>
                  </div>
                </div>

                {/* image section */}
                <div className="order-1 sm:order-2 justify-center items-center min-w-0">
                  <div className="relative z-10 w-full flex justify-center">
                    <img
                      src={data.img}
                      alt=""
                      className="h-75 sm:h-112.5 object-contain mx-auto"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default Hero;
