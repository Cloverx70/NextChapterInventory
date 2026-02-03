"use client";

import { AnimatePresence, motion } from "framer-motion";
import React, { SetStateAction } from "react";

import { IconType } from "react-icons";
import Link from "next/link";

interface RouteTabProps {
  label: string;
  href: string;
  Icon: IconType;
  ActiveIcon: IconType;
  isActive: boolean;
  sidebarOpen: boolean;
  setsidebarOpen: React.Dispatch<SetStateAction<boolean>>;
}

const RouteTab = ({
  label,
  href,
  Icon,
  ActiveIcon,
  isActive,
  sidebarOpen,
  setsidebarOpen,
}: RouteTabProps) => {
  const handleOpenSidebar = () => {
    if (!sidebarOpen) setsidebarOpen(true);
  };
  const I = isActive ? ActiveIcon : Icon;

  return (
    <Link
      href={href}
      onClick={handleOpenSidebar}
      className="group relative w-full"
    >
      {isActive && (
        <motion.div
          layoutId="active-route-pill"
          className="absolute inset-0 rounded-l-full bg-section-bg"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}

      {!isActive && (
        <motion.div
          className="absolute inset-0 rounded-l-full bg-primary-text/5 opacity-0 group-hover:opacity-100  transition-all duration-100 ease-linear"
          transition={{ duration: 0.12 }}
        />
      )}

      <div className="relative flex h-14 items-center gap-5 px-8 text-primary-text">
        <motion.div
          initial={false}
          animate={{ scale: isActive ? 1.1 : 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
          className="shrink-0"
        >
          <I size={25} />
        </motion.div>

        <AnimatePresence>
          {sidebarOpen && (
            <motion.p
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className={`text-sm whitespace-nowrap ${
                isActive ? "font-semibold" : "font-normal"
              }`}
            >
              {label}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Link>
  );
};

export default RouteTab;
