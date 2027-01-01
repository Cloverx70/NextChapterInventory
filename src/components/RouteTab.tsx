"use client";

import { AnimatePresence, motion } from "framer-motion";
import React, { ElementType, ReactNode } from "react";

import Link from "next/link";

interface RouteTabProps {
  href: string;

  // Supporting different names so your constants
  // don't have to be rewritten right now.
  label?: string;
  title?: string;
  name?: string;

  // Supports icon: Component
  // and Icon: Component
  icon?: ElementType | ReactNode;
  Icon?: ElementType | ReactNode;

  isActive: boolean;
  sidebarOpen: boolean;

  /*
   * Mobile uses this to close drawer
   * after navigation.
   *
   * Desktop doesn't need it.
   */
  onNavigate?: () => void;
}

export default function RouteTab({
  href,
  label,
  title,
  name,
  icon,
  Icon,
  isActive,
  sidebarOpen,
  onNavigate,
}: RouteTabProps) {
  const routeLabel = label ?? title ?? name ?? "Route";

  const routeIcon = icon ?? Icon;

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="relative block"
      title={!sidebarOpen ? routeLabel : undefined}
    >
      <motion.div
        whileTap={{
          scale: 0.97,
        }}
        transition={{
          duration: 0.12,
        }}
        className={`
          relative
          flex
          h-11
          items-center
          rounded-xl
          transition-colors
          duration-200

          ${sidebarOpen ? "gap-3 px-3" : "justify-center px-0"}

          ${
            isActive
              ? `
                bg-[#FAF7F2]
                text-[#5A2E1B]
                shadow-sm
              `
              : `
                text-[#D8C9BE]
                hover:bg-white/[0.07]
                hover:text-white
              `
          }
        `}
      >
        {/* ACTIVE LEFT INDICATOR */}

        {isActive && (
          <motion.div
            layoutId="sidebar-active-route"
            className="
              absolute
              -left-3
              h-6
              w-1
              rounded-r-full
              bg-[#E97824]
            "
            transition={{
              type: "spring",
              stiffness: 350,
              damping: 30,
            }}
          />
        )}

        {/* ICON */}

        <RouteIcon icon={routeIcon} />

        {/* LABEL */}

        <AnimatePresence initial={false} mode="popLayout">
          {sidebarOpen && (
            <motion.span
              initial={{
                opacity: 0,
                x: -8,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -8,
              }}
              transition={{
                duration: 0.16,
              }}
              className="
                min-w-0
                truncate
                whitespace-nowrap
                text-sm
                font-medium
              "
            >
              {routeLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </Link>
  );
}

/* ====================================================== */
/* SAFE ICON RENDERER */
/* ====================================================== */

function RouteIcon({ icon }: { icon?: ElementType | ReactNode }) {
  /*
   * This prevents:
   *
   * Element type is invalid...
   * but got undefined
   */

  if (!icon) {
    return (
      <div
        className="
          size-[18px]
          shrink-0
          rounded
          border
          border-current/40
        "
      />
    );
  }

  /*
   * Handles:
   *
   * icon: <Package />
   */

  if (React.isValidElement(icon)) {
    return React.cloneElement(
      icon as React.ReactElement<{
        className?: string;
      }>,
      {
        className: "size-[18px] shrink-0",
      },
    );
  }

  /*
   * Handles:
   *
   * icon: Package
   *
   * OR
   *
   * Icon: Package
   */

  const IconComponent = icon as ElementType;

  return <IconComponent className="size-[18px] shrink-0" />;
}
