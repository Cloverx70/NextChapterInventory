"use client";

import { MAIN_NAV_ROUTES, SETTINGS_NAV_ROUTES } from "@/lib/constants";

import Image from "next/image";
import LogoPng from "../assets/NextChapter.png";
import RouteTab from "./RouteTab";
import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";

const sidebarVariants = {
  open: { width: "12%" },
  closed: { width: "5%" },
};

const Sidebar = () => {
  const path = usePathname();
  const [sidebarOpen, setsidebarOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{
        opacity: 1,
        x: 0,
        ...(sidebarOpen ? sidebarVariants.open : sidebarVariants.closed),
      }}
      transition={{ type: "tween", stiffness: 260, damping: 30 }}
      className="h-screen sticky top-0 bg-custom-primary-bg flex flex-col justify-between py-4 overflow-hidden"
    >
      {/* Logo */}
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={() => setsidebarOpen(!sidebarOpen)}
        className="w-full flex justify-center cursor-pointer"
      >
        <Image
          src={LogoPng}
          alt="logo"
          width={sidebarOpen ? 120 : 60}
          height={sidebarOpen ? 40 : 20}
          priority
          quality={90}
          className="object-contain"
        />
      </motion.div>

      {/* Main routes */}
      <div className="w-full flex flex-col">
        {MAIN_NAV_ROUTES.map((i) => (
          <RouteTab
            key={`main-${i.href}`}
            {...i}
            isActive={path.startsWith(i.baseHref)}
            sidebarOpen={sidebarOpen}
            setsidebarOpen={setsidebarOpen}
          />
        ))}
      </div>

      {/* Settings routes */}
      <div className="w-full flex flex-col">
        {SETTINGS_NAV_ROUTES.map((i) => (
          <RouteTab
            key={`settings-${i.href}`}
            {...i}
            isActive={path.startsWith(i.baseHref)}
            sidebarOpen={sidebarOpen}
            setsidebarOpen={setsidebarOpen}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default Sidebar;
