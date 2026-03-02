"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import DataFramePill from "../dashboard/_components/DataFramePill";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function InventoryLayoutPage({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const path = usePathname();

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
  return (
    <div className="w-full p-5 flex flex-col gap-5 max-h-screen">
      <div className=" h-[10vh] flex flex-col gap-5 ">
        <div className="flex flex-col gap-10">
          <p className="text-3xl">Inventory</p>
        </div>
        <div className=" w-full flex justify-start items-center gap-3">
          <Link href={"/inventory/p"}>
            <DataFramePill
              label="Products"
              className={`${path.startsWith("/inventory/p") ? "bg-primary-text hover:bg-primary-text text-custom-primary-bg" : ""}`}
            />
          </Link>
          <Link href={"/inventory/c"}>
            <DataFramePill
              label="Categories"
              className={`${path.startsWith("/inventory/c") ? "bg-primary-text hover:bg-primary-text text-custom-primary-bg" : ""}`}
            />
          </Link>
          <Link href={"/inventory/d"}>
            <DataFramePill
              label="Deals"
              className={`${path.startsWith("/inventory/d") ? "bg-primary-text hover:bg-primary-text text-custom-primary-bg" : ""}`}
            />
          </Link>
        </div>
      </div>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </div>
  );
}
