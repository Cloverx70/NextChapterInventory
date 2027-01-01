import {
  BsBoxSeam,
  BsBoxSeamFill,
  BsExclamationCircle,
  BsExclamationCircleFill,
} from "react-icons/bs";
import { GoHome, GoHomeFill } from "react-icons/go";
import { IoSettingsOutline, IoSettingsSharp } from "react-icons/io5";
import {
  LuActivity,
  LuChartNoAxesCombined,
  LuClipboardList,
  LuFileText,
  LuPackageCheck,
  LuPackageSearch,
  LuTruck,
  LuUsers,
} from "react-icons/lu";
import {
  MdCategory,
  MdLocalShipping,
  MdOutlineCategory,
  MdOutlineInventory2,
  MdOutlineLocalShipping,
  MdSupportAgent,
} from "react-icons/md";
import {
  PiBackpack,
  PiBackpackFill,
  PiClipboardText,
  PiClipboardTextFill,
  PiSealPercentFill,
  PiSealPercentLight,
} from "react-icons/pi";
import {
  RiBarChartBoxFill,
  RiBarChartBoxLine,
  RiGlobalFill,
  RiGlobalLine,
  RiInboxFill,
} from "react-icons/ri";

import { FiInbox } from "react-icons/fi";
import { HiMiniPercentBadge } from "react-icons/hi2";
import { IconType } from "react-icons";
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
  roles?: string[];
}

export interface NavGroup {
  id: string;
  label: string;
  Icon: IconType;
  items: NavItem[];
}

export const DASHBOARD_NAV_ROUTE: NavItem = {
  id: 1,
  label: "Dashboard",
  href: "/dashboard",
  baseHref: "/dashboard",
  Icon: GoHome,
  ActiveIcon: GoHomeFill,
};

export const MAIN_NAV_GROUPS: NavGroup[] = [
  {
    id: "inventory",
    label: "Inventory",
    Icon: PiBackpack,
    items: [
      {
        id: 1,
        label: "Products",
        href: "/inventory/p",
        baseHref: "/inventory/p",
        Icon: BsBoxSeam,
        ActiveIcon: BsBoxSeamFill,
      },
      {
        id: 2,
        label: "Categories",
        href: "/inventory/c",
        baseHref: "/inventory/c",
        Icon: MdOutlineCategory,
        ActiveIcon: MdCategory,
      },
      {
        id: 3,
        label: "Deals",
        href: "/inventory/d",
        baseHref: "/inventory/d",
        Icon: PiSealPercentLight,
        ActiveIcon: PiSealPercentFill,
      },
      {
        id: 4,
        label: "Stock Audit Logs",
        href: "/inventory/activity",
        baseHref: "/inventory/activity",
        Icon: LuActivity,
        ActiveIcon: LuActivity,
      },
      {
        id: 5,
        label: "Stock Adjustments",
        href: "/inventory/adjustments",
        baseHref: "/inventory/adjustments",
        Icon: PiClipboardText,
        ActiveIcon: PiClipboardTextFill,
      },
      {
        id: 6,
        label: "Inventory Reports",
        href: "/inventory/reports",
        baseHref: "/inventory/reports",
        Icon: LuChartNoAxesCombined,
        ActiveIcon: LuChartNoAxesCombined,
      },
    ],
  },
  {
    id: "purchasing",
    label: "Purchasing",
    Icon: LuTruck,
    items: [
      {
        id: 1,
        label: "Purchase Orders",
        href: "/purchasing/purchase-orders",
        baseHref: "/purchasing/purchase-orders",
        Icon: LuClipboardList,
        ActiveIcon: LuClipboardList,
      },
      {
        id: 2,
        label: "Supplier Invoices",
        href: "/purchasing/invoices",
        baseHref: "/purchasing/invoices",
        Icon: LuFileText,
        ActiveIcon: LuFileText,
      },
      {
        id: 3,
        label: "Goods Receipts",
        href: "/purchasing/receipts",
        baseHref: "/purchasing/receipts",
        Icon: LuPackageCheck,
        ActiveIcon: LuPackageCheck,
      },
      {
        id: 4,
        label: "Suppliers",
        href: "/purchasing/suppliers",
        baseHref: "/purchasing/suppliers",
        Icon: LuUsers,
        ActiveIcon: LuUsers,
      },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    Icon: FiInbox,
    items: [
      {
        id: 1,
        label: "Orders",
        href: "/orders",
        baseHref: "/orders",
        Icon: FiInbox,
        ActiveIcon: RiInboxFill,
      },
      {
        id: 2,
        label: "Shipments",
        href: "/shipping",
        baseHref: "/shipping",
        Icon: MdOutlineLocalShipping,
        ActiveIcon: MdLocalShipping,
      },
    ],
  },
  {
    id: "analytics",
    label: "Analytics",
    Icon: RiBarChartBoxLine,
    items: [
      {
        id: 1,
        label: "Reports",
        href: "/analytics/reports",
        baseHref: "/analytics/reports",
        Icon: LuFileText,
        ActiveIcon: LuFileText,
      },
      {
        id: 2,
        label: "Sales Analytics",
        href: "/analytics/sales",
        baseHref: "/analytics/sales",
        Icon: RiBarChartBoxLine,
        ActiveIcon: RiBarChartBoxFill,
      },
    ],
  },
];

export const SECONDARY_NAV_ROUTES: NavItem[] = [
  {
    id: 1,
    label: "Marketplace",
    href: "/marketplace",
    baseHref: "/marketplace",
    Icon: RiGlobalLine,
    ActiveIcon: RiGlobalFill,
  },
  {
    id: 2,
    label: "Settings",
    href: "/settings",
    baseHref: "/settings",
    Icon: IoSettingsOutline,
    ActiveIcon: IoSettingsSharp,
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
function HiOutlinePercentBadge(props: IconBaseProps): ReactNode {
  throw new Error("Function not implemented.");
}
