"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { ChevronDown } from "lucide-react";
import { IconType } from "react-icons";
import type { NavItem } from "@/lib/constants";
import RouteTab from "./RouteTab";

interface Props {
  id: string;
  label: string;
  Icon: IconType;
  items: NavItem[];
  pathname: string;
  sidebarOpen: boolean;
  onNavigate?: () => void;
}

function isRouteActive(pathname: string, baseHref: string) {
  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}

export default function SidebarNavigationGroup({
  id,
  label,
  Icon,
  items,
  pathname,
  sidebarOpen,
  onNavigate,
}: Props) {
  const hasActiveChild = items.some((item) =>
    isRouteActive(pathname, item.baseHref),
  );

  const [open, setOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) setOpen(true);
  }, [hasActiveChild]);

  return (
    <div className="flex flex-col">
      <motion.button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        whileTap={{ scale: 0.98 }}
        className={`
          flex h-11 w-full items-center rounded-xl
          transition-colors duration-200
          ${sidebarOpen ? "gap-3 px-3" : "justify-center"}
          ${
            hasActiveChild
              ? "text-white"
              : "text-[#D8C9BE] hover:bg-white/[0.07] hover:text-white"
          }
        `}
        title={!sidebarOpen ? label : undefined}
        aria-expanded={open}
      >
        <Icon className="size-[18px] shrink-0" />

        {sidebarOpen && (
          <>
            <span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
              {label}
            </span>

            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="size-4 opacity-60" />
            </motion.span>
          </>
        )}
      </motion.button>

      <AnimatePresence initial={false}>
        {open && sidebarOpen && (
          <motion.div
            key={`${id}-children`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
              opacity: { duration: 0.16 },
            }}
            className="overflow-hidden"
          >
            <div className="ml-[21px] mt-1 flex flex-col gap-1 border-l border-white/15 pl-3">
              {items.map((item) => (
                <RouteTab
                  key={`${id}-${item.href}`}
                  {...item}
                  isActive={isRouteActive(pathname, item.baseHref)}
                  sidebarOpen={sidebarOpen}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
