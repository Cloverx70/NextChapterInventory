import { BsExclamationCircle, BsExclamationCircleFill } from "react-icons/bs";
import { GoHome, GoHomeFill } from "react-icons/go";
import { IoSettingsOutline, IoSettingsSharp } from "react-icons/io5";
import {
  MdLocalShipping,
  MdOutlineLocalShipping,
  MdSupportAgent,
} from "react-icons/md";
import { PiBackpack, PiBackpackFill } from "react-icons/pi";
import { RiGlobalFill, RiGlobalLine, RiInboxFill } from "react-icons/ri";

import { FiInbox } from "react-icons/fi";
import { IconType } from "react-icons";
import { LuActivity } from "react-icons/lu";
import axios from "axios";

export const AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
});

export interface NavItem {
  id: number;
  label: string;
  href: string;
  baseHref: string;
  Icon: IconType;
  ActiveIcon: IconType;
}

export const MAIN_NAV_ROUTES: NavItem[] = [
  {
    id: 1,
    label: "Dashboard",
    href: "/dashboard",
    baseHref: "/dashboard",
    Icon: GoHome,
    ActiveIcon: GoHomeFill,
  },
  {
    id: 2,
    label: "Inventory",
    href: "/inventory/p",
    baseHref: "/inventory",
    Icon: PiBackpack,
    ActiveIcon: PiBackpackFill,
  },
  {
    id: 3,
    label: "Marketplace",
    href: "/marketplace",
    baseHref: "/marketplace",
    Icon: RiGlobalLine,
    ActiveIcon: RiGlobalFill,
  },
  {
    id: 4,
    label: "Orders",
    href: "/orders",
    baseHref: "/orders",
    Icon: FiInbox,
    ActiveIcon: RiInboxFill,
  },
  {
    id: 5,
    label: "Shipping",
    href: "/shipping",
    baseHref: "/shipping",
    Icon: MdOutlineLocalShipping,
    ActiveIcon: MdLocalShipping,
  },
];

export const SETTINGS_NAV_ROUTES: NavItem[] = [
  {
    id: 1,
    label: "Settings",
    href: "/settings",
    baseHref: "/settings",
    Icon: IoSettingsOutline,
    ActiveIcon: IoSettingsSharp,
  },
  {
    id: 2,
    label: "Activity & Inventory",
    href: "/activity",
    baseHref: "/activity",
    Icon: LuActivity,
    ActiveIcon: LuActivity,
  },
  {
    id: 3,
    label: "What's New",
    href: "/whats-new",
    baseHref: "/whats-new",
    Icon: BsExclamationCircle,
    ActiveIcon: BsExclamationCircleFill,
  },
  {
    id: 4,
    label: "Help & Support",
    href: "/support",
    baseHref: "/support",
    Icon: MdSupportAgent,
    ActiveIcon: MdSupportAgent,
  },
];

export const NoImageAddress =
  "https://cdn-icons-png.flaticon.com/128/17807/17807769.png";
