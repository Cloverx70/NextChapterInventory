"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import {
  DASHBOARD_NAV_ROUTE,
  MAIN_NAV_GROUPS,
  SECONDARY_NAV_ROUTES,
} from "@/lib/constants";
import { useEffect, useState } from "react";

import type { IconType } from "react-icons";
import Image from "next/image";
import Link from "next/link";
import LogoPng from "../assets/NextChapter.png";
import type { NavItem } from "@/lib/constants";
import { usePathname } from "next/navigation";

const SIDEBAR_EXPANDED = 252;
const SIDEBAR_COLLAPSED = 76;

type SidebarNavGroup = {
  id: string;
  label: string;
  Icon: IconType;
  items: NavItem[];
};

export default function Sidebar() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeGroup = MAIN_NAV_GROUPS.find((group: SidebarNavGroup) =>
    group.items.some((item) => isRouteActive(pathname, item.baseHref)),
  );

  const [expandedGroup, setExpandedGroup] = useState<string | null>(
    activeGroup?.id ?? null,
  );

  useEffect(() => {
    if (activeGroup) {
      setExpandedGroup(activeGroup.id);
    }
  }, [activeGroup?.id]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleGroupToggle = (id: string) => {
    if (!sidebarOpen) {
      setSidebarOpen(true);
      setExpandedGroup(id);
      return;
    }

    setExpandedGroup((current) => (current === id ? null : id));
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED }}
        transition={{ duration: 0.24, ease: [0.4, 0, 0.2, 1] }}
        className="
          sticky top-0 z-30 hidden h-screen shrink-0
          flex-col overflow-hidden border-r border-white/10
          bg-accent-burgundy md:flex
        "
      >
        {/* BRAND */}
        <div className="relative flex h-[82px] shrink-0 items-center justify-center border-b border-white/10 px-3">
          <motion.div
            animate={{
              width: sidebarOpen ? 154 : 48,
              height: sidebarOpen ? 56 : 48,
            }}
            transition={{ duration: 0.24 }}
            className="relative shrink-0 overflow-hidden rounded-xl bg-accent-cream"
          >
            <Image
              src={LogoPng}
              alt="Next Chapter"
              fill
              priority
              sizes="154px"
              className="object-contain"
            />
          </motion.div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setSidebarOpen((previous) => !previous)}
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            className="
              absolute -right-3.5 top-1/2 z-40 flex size-7
              -translate-y-1/2 items-center justify-center
              rounded-full border border-[#E8DED5] bg-white
              text-[#5A2E1B] shadow-md
            "
          >
            {sidebarOpen ? (
              <PanelLeftClose className="size-3.5" />
            ) : (
              <PanelLeftOpen className="size-3.5" />
            )}
          </motion.button>
        </div>

        {/* NAVIGATION */}
        <div className="flex min-h-0 flex-1 flex-col px-3 pt-5">
          {/* DASHBOARD */}
          <RouteItem
            item={DASHBOARD_NAV_ROUTE}
            active={isRouteActive(pathname, DASHBOARD_NAV_ROUTE.baseHref)}
            expanded={sidebarOpen}
          />

          {/* WORKSPACE */}
          <SectionLabel visible={sidebarOpen}>Workspace</SectionLabel>

          <nav className="mt-2 flex flex-col gap-1">
            {MAIN_NAV_GROUPS.map((group: SidebarNavGroup) => (
              <SidebarGroup
                key={group.id}
                group={group}
                pathname={pathname}
                sidebarOpen={sidebarOpen}
                expanded={expandedGroup === group.id}
                onToggle={() => handleGroupToggle(group.id)}
              />
            ))}
          </nav>

          <div className="mt-auto" />

          {/* PREFERENCES */}
          <div className="border-t border-white/10 pb-3 pt-3">
            <SectionLabel visible={sidebarOpen}>Preferences</SectionLabel>

            <nav className="mt-2 flex flex-col gap-1">
              {SECONDARY_NAV_ROUTES.map((item: NavItem) => (
                <RouteItem
                  key={item.href}
                  item={item}
                  active={isRouteActive(pathname, item.baseHref)}
                  expanded={sidebarOpen}
                />
              ))}
            </nav>
          </div>

          {/* FOOTER */}
          <AnimatePresence initial={false}>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="shrink-0 overflow-hidden border-t border-white/10 py-3"
              >
                <p className="text-center text-[10px] font-medium tracking-[0.12em] text-[#C8B7AA]/45">
                  NEXT CHAPTER · ADMIN
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      {/* MOBILE MENU BUTTON */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="
          fixed left-4 top-4 z-40 flex size-11 items-center
          justify-center rounded-xl border border-[#E8DED5]
          bg-white text-[#5A2E1B] shadow-lg md:hidden
        "
      >
        <Menu className="size-5" />
      </motion.button>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] md:hidden"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 330, damping: 32 }}
              className="
                fixed bottom-0 left-0 top-0 z-[60]
                flex w-[84vw] max-w-[310px] flex-col
                overflow-hidden bg-accent-burgundy shadow-2xl md:hidden
              "
            >
              {/* MOBILE BRAND */}
              <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-5">
                <Image
                  src={LogoPng}
                  alt="Next Chapter"
                  priority
                  className="h-auto w-[145px] object-contain"
                />

                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/15"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* MOBILE NAVIGATION */}
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-5">
                <RouteItem
                  item={DASHBOARD_NAV_ROUTE}
                  active={isRouteActive(pathname, DASHBOARD_NAV_ROUTE.baseHref)}
                  expanded
                  onNavigate={() => setMobileOpen(false)}
                />

                <SectionLabel visible>Workspace</SectionLabel>

                <nav className="mt-2 flex flex-col gap-1">
                  {MAIN_NAV_GROUPS.map((group: SidebarNavGroup) => (
                    <SidebarGroup
                      key={`mobile-${group.id}`}
                      group={group}
                      pathname={pathname}
                      sidebarOpen
                      expanded={expandedGroup === group.id}
                      onToggle={() => handleGroupToggle(group.id)}
                      onNavigate={() => setMobileOpen(false)}
                    />
                  ))}
                </nav>
              </div>

              {/* MOBILE PREFERENCES */}
              <div className="shrink-0 border-t border-white/10 px-3 pb-3 pt-3">
                <SectionLabel visible>Preferences</SectionLabel>

                <nav className="mt-2 flex flex-col gap-1">
                  {SECONDARY_NAV_ROUTES.map((item: NavItem) => (
                    <RouteItem
                      key={`mobile-${item.href}`}
                      item={item}
                      active={isRouteActive(pathname, item.baseHref)}
                      expanded
                      onNavigate={() => setMobileOpen(false)}
                    />
                  ))}
                </nav>

                <p className="mt-3 border-t border-white/10 pt-3 text-center text-[10px] font-medium tracking-[0.12em] text-[#C8B7AA]/45">
                  NEXT CHAPTER · ADMIN
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* NAVIGATION GROUP */

function SidebarGroup({
  group,
  pathname,
  sidebarOpen,
  expanded,
  onToggle,
  onNavigate,
}: {
  group: SidebarNavGroup;
  pathname: string;
  sidebarOpen: boolean;
  expanded: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}) {
  const GroupIcon = group.Icon;
  const hasActiveChild = group.items.some((item) =>
    isRouteActive(pathname, item.baseHref),
  );

  return (
    <div className="flex flex-col">
      <motion.button
        type="button"
        whileTap={{ scale: 0.985 }}
        onClick={onToggle}
        aria-expanded={sidebarOpen ? expanded : undefined}
        title={!sidebarOpen ? group.label : undefined}
        className={`
          group flex h-10 w-full items-center rounded-lg
          transition-colors duration-150
          ${sidebarOpen ? "gap-3 px-3" : "justify-center"}
          ${
            hasActiveChild
              ? "text-white"
              : "text-[#D8C9BE] hover:bg-white/[0.07] hover:text-white"
          }
        `}
      >
        <GroupIcon className="size-[18px] shrink-0" />

        {sidebarOpen && (
          <>
            <span className="min-w-0 flex-1 truncate text-left text-[13px] font-semibold">
              {group.label}
            </span>

            <motion.span
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.18 }}
              className="shrink-0"
            >
              <ChevronDown className="size-3.5 opacity-55" />
            </motion.span>
          </>
        )}

        {!sidebarOpen && hasActiveChild && (
          <span className="absolute right-2 size-1.5 rounded-full bg-[#E97824]" />
        )}
      </motion.button>

      <AnimatePresence initial={false}>
        {expanded && sidebarOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="ml-[21px] mt-1 flex flex-col gap-0.5 border-l border-white/15 py-1 pl-3">
              {group.items.map((item) => (
                <RouteItem
                  key={`${group.id}-${item.href}`}
                  item={item}
                  active={isRouteActive(pathname, item.baseHref)}
                  expanded
                  compact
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

/* ROUTE ITEM */

function RouteItem({
  item,
  active,
  expanded,
  compact = false,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  expanded: boolean;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const ItemIcon = active ? item.ActiveIcon : item.Icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={!expanded ? item.label : undefined}
      className={`
        group relative flex w-full items-center rounded-lg
        transition-colors duration-150
        ${compact ? "h-[34px] gap-2.5 px-2" : "h-10 gap-3 px-3"}
        ${!expanded ? "justify-center px-0" : ""}
        ${
          active
            ? "bg-[#FAF7F2] text-[#5A2E1B] shadow-sm"
            : "text-[#D8C9BE] hover:bg-white/[0.07] hover:text-white"
        }
      `}
    >
      <ItemIcon className={`shrink-0 ${compact ? "size-4" : "size-[18px]"}`} />

      {expanded && (
        <span
          className={`
            min-w-0 truncate whitespace-nowrap font-medium
            ${compact ? "text-[12px]" : "text-[13px]"}
          `}
        >
          {item.label}
        </span>
      )}

      {active && (
        <motion.span
          layoutId="sidebar-active-indicator"
          className="absolute -left-3 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#E97824]"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
    </Link>
  );
}

/* SECTION LABEL */

function SectionLabel({
  visible,
  children,
}: {
  visible: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5 h-4 overflow-hidden px-3">
      <AnimatePresence initial={false}>
        {visible && (
          <motion.p
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#C8B7AA]/50"
          >
            {children}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ROUTE MATCHING */

function isRouteActive(pathname: string, baseHref: string) {
  if (baseHref === "/") return pathname === "/";

  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}
