"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GetAllDeals, IDeal } from "./action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DotLoader } from "react-spinners";
import { MoreHorizontalIcon } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { formatRelativeDate } from "@/lib/utils";
import { useDebounce } from "@/lib/utils";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInfiniteScrollInContainer } from "@/hooks/useInfiniteScrollInContainer";
import { useRouter } from "next/navigation";

export default function DealsPage() {
  const router = useRouter();

  const [searchQuery, setsearchQuery] = useState<string>("");
  const debouncedQuery = useDebounce(searchQuery, 300);
  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const {
    data,
    isLoading: dealsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["DEALS_INFINITE", trimmedQuery],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => GetAllDeals(trimmedQuery, 20, pageParam),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? (lastPage.page ?? 1) + 1 : undefined,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const deals = useMemo(
    () =>
      data?.pages.flatMap(
        (
          p:
            | {
                deals: IDeal[];
                page: number;
                limit: number;
                total: number;
                hasMore: boolean;
              }
            | undefined,
        ) => p?.deals ?? [],
      ) ?? [],
    [data],
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sentinelRef = useInfiniteScrollInContainer(
    scrollRef as React.RefObject<HTMLElement>,
    () => {
      if (hasNextPage && !isFetchingNextPage) fetchNextPage();
    },
    !!hasNextPage,
  );

  return (
    <div className="h-[calc(100vh-140px)] w-full flex flex-col gap-5">
      {/* HEADER CARD */}
      <Card className="w-full bg-custom-primary-bg border-0">
        <CardHeader className="flex flex-col gap-5">
          <div className="w-full flex justify-between">
            <div className="w-full flex flex-col gap-1">
              <CardTitle>Deals</CardTitle>
              <CardDescription>
                Automatic offers like BOGO, bundles, conditional discounts, and
                cart rules
              </CardDescription>
            </div>

            {/* You said no dialogs - keep button for routing later */}
            <Button className="bg-primary-text">Add Deal</Button>
          </div>

          <SearchInput
            setSearchQuery={setsearchQuery}
            SearchQuery={searchQuery}
            placeholder={"Search for deals"}
          />
        </CardHeader>
      </Card>

      {/* TABLE CARD */}
      <Card className="flex-1 bg-custom-primary-bg border-0 overflow-hidden px-5">
        <CardContent className="h-full p-0">
          {dealsLoading ? (
            <div className="w-full h-full flex items-center justify-center">
              <DotLoader color="#3b2a1a" />
            </div>
          ) : (
            <div
              ref={scrollRef}
              className="h-full overflow-y-auto overflow-x-auto"
            >
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-custom-primary-bg border-b">
                  <TableRow className="text-primary-text">
                    <TableHead>ID</TableHead>
                    <TableHead>Deal</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Trigger</TableHead>
                    <TableHead>Benefit</TableHead>
                    <TableHead>Applies To</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start</TableHead>
                    <TableHead>End</TableHead>
                    <TableHead>Last updated</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {deals?.map((deal) => (
                    <TableRow
                      key={deal.id}
                      className="h-13 cursor-pointer"
                      onClick={() => router.push(`/inventory/d/${deal.id}`)}
                    >
                      <TableCell className="font-medium">{deal.id}</TableCell>
                      <TableCell className="font-medium">
                        {deal.title}
                      </TableCell>
                      <TableCell>{deal.type}</TableCell>

                      <TableCell className="text-muted-foreground">
                        {deal.trigger ?? "-"}
                      </TableCell>

                      <TableCell>{deal.benefit ?? "-"}</TableCell>

                      <TableCell className="text-muted-foreground">
                        {formatAppliesTo(deal)}
                      </TableCell>

                      <TableCell>{deal.priority ?? "-"}</TableCell>
                      <TableCell>{deal.status}</TableCell>

                      <TableCell className="text-muted-foreground">
                        {deal.start
                          ? new Date(deal.start).toLocaleDateString()
                          : "-"}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {deal.end
                          ? new Date(deal.end).toLocaleDateString()
                          : "-"}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {deal.updatedAt
                          ? formatRelativeDate(deal.updatedAt)
                          : "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div
                ref={sentinelRef}
                className="h-12 w-full flex items-center justify-center"
              >
                {isFetchingNextPage ? <DotLoader color="#3b2a1a" /> : null}
              </div>

              {!hasNextPage && deals.length > 0 ? (
                <div className="py-1 text-center text-sm text-muted-foreground">
                  No more deals.
                </div>
              ) : null}

              {!dealsLoading && deals.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  No deals found.
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function formatAppliesTo(deal: IDeal) {
  if (!deal.scope) return "Global";

  const scope = String(deal.scope).toLowerCase();
  const count = deal.scopeIds?.length ?? 0;

  if (scope === "products")
    return count ? `Products (${count})` : "Products (All)";
  if (scope === "categories")
    return count ? `Categories (${count})` : "Categories (All)";
  if (scope === "global" || scope === "all") return "Global";

  return deal.scope;
}
