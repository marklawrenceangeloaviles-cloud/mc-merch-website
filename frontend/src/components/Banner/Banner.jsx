import React from "react";
import BannerImg from "../../assets/Banner/Minecraft_Banner_Stall.png";

import { Icon } from "@imumd/mcicons/react";
import emerald from "@imumd/mcicons/definitions/emerald";
import chest from "@imumd/mcicons/definitions/chest";
import clock from "@imumd/mcicons/definitions/clock";
import diamond from "@imumd/mcicons/definitions/diamond";

import BannerBackground from "../../assets/Holiday_BG_Night.png";

const Banner = () => {
  return (
    <section className="relative isolate w-full min-h-svh overflow-hidden pt-30 pb-27">
      {/* Animated Background */}
      <div
        data-aos="zoom-out"
        data-aos-duration="1500"
        className="absolute inset-0 -z-20 overflow-hidden"
      >
        <div
          className="banner-bg absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${BannerBackground})` }}
        />
      </div>

      {/* Dark Overlay */}
      <div className="absolute inset-0 -z-10 bg-black/50" />

      {/* Main Content */}
      <div className="relative z-10 container max-w-7xl mx-auto px-15">
        {/* Header Section */}
        <div className="w-full text-center mb-12">
          <div className="mx-auto w-fit">
            <div className="relative">
              <span
                className="invisible whitespace-nowrap font-mono text-2xl sm:text-3xl font-bold"
                aria-hidden="true"
              >
                HOLIDAY SALE — UP TO 50% OFF!
              </span>

              <h1 className="animate-typing absolute top-0 left-0 overflow-hidden whitespace-nowrap border-r-4 border-red-500 font-mono text-2xl sm:text-3xl font-bold text-red-400">
                HOLIDAY SALE — UP TO 50% OFF!
              </h1>
            </div>
          </div>

          <p className="text-sm text-white mt-2">
            Celebrate the season with exclusive merchandise and exciting deals.
          </p>
        </div>

        {/* Banner Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-center mt-20">
          {/* Image Section */}
          <div data-aos="fade-up-right">
            <img
              src={BannerImg}
              alt="Minecraft Holiday Marketplace"
              className="max-w-130 h-auto w-full mx-auto object-cover rounded-lg drop-shadow-2xl motion-blur-in-md motion-duration-[4s]"
            />
          </div>

          {/* Holiday Benefits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 mt-5 pb-4">
            {/* Exclusive Deals */}
            <div
              data-aos="zoom-in"
              data-aos-delay="0"
              className="flex items-start gap-3"
            >
              <div className="w-10 h-11 shrink-0 flex items-center justify-center">
                <Icon icon={emerald} size={40} title="Emerald" />
              </div>

              <div>
                <h3 className="text-lg font-bold mb-2 text-white">
                  Exclusive Deals
                </h3>

                <p className="text-sm text-white/80 leading-relaxed">
                  Enjoy up to 50% OFF on selected Minecraft merchandise and
                  holiday favorites!
                </p>
              </div>
            </div>

            {/* Gifts for Every Adventurer */}
            <div
              data-aos="zoom-in"
              data-aos-delay="200"
              className="flex items-start gap-3"
            >
              <div className="w-10 h-11 shrink-0 flex items-center justify-center">
                <Icon icon={chest} size={38} title="Chest" />
              </div>

              <div>
                <h3 className="text-lg font-bold mb-2 text-white">
                  Gifts of Adventurers
                </h3>

                <p className="text-sm text-white/80 leading-relaxed">
                  Find the perfect gifts, from collectible items to
                  Minecraft-inspired apparel.
                </p>
              </div>
            </div>

            {/* Limited-Time Offers */}
            <div
              data-aos="zoom-in"
              data-aos-delay="400"
              className="flex items-start gap-3"
            >
              <div className="w-10 h-11 shrink-0 flex items-center justify-center">
                <Icon icon={clock} size={32} title="Clock" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold mb-2 text-white">
                  Limited-Time Offers
                </h3>

                <p className="text-sm text-white/80 leading-relaxed">
                  Don't let these deals despawn! Grab your favorites before the
                  holiday sale ends.
                </p>
              </div>
            </div>

            {/* Quality Merchandise */}
            <div
              data-aos="zoom-in"
              data-aos-delay="600"
              className="flex items-start gap-3"
            >
              <div className="w-10 h-11 shrink-0 flex items-center justify-center">
                <Icon icon={diamond} size={37} title="Diamond" />
              </div>

              <div>
                <h3 className="text-lg font-bold mb-2 text-white">
                  Quality Merchandise
                </h3>

                <p className="text-sm text-white/80 leading-relaxed">
                  Discover unique designs and must-have collectibles made for
                  every Minecraft fan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
