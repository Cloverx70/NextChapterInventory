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
import { GetAllProducts, IProduct } from "./action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRelativeDate, useDebounce } from "@/lib/utils";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import CreateProductForm from "./_components/CreateProduct";
import DeleteProductForm from "./_components/DeleteProduct";
import { Dialog } from "@/components/ui/dialog";
import { DotLoader } from "react-spinners";
import DuplicateProductForm from "./_components/DuplicateProduct";
import EditProduct from "./_components/EditProduct";
import Image from "next/image";
import { MdOutlineProductionQuantityLimits } from "react-icons/md";
import { MoreHorizontalIcon } from "lucide-react";
import { NoImageAddress } from "@/lib/constants";
import SearchInput from "@/components/SearchInput";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInfiniteScrollInContainer } from "@/hooks/useInfiniteScrollInContainer";

export default function ProductsPage() {
  // Dialog States
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [deleteOpen, setdeleteOpen] = useState(false);

  // Search
  const [searchQuery, setsearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 300);
  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );

  const {
    data,
    isLoading: ProductsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["PRODUCTS_INFINITE", trimmedQuery],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => GetAllProducts(trimmedQuery, 20, pageParam),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? (lastPage.page ?? 1) + 1 : undefined,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const products = useMemo(
    () =>
      data?.pages.flatMap(
        (
          p:
            | {
                products: IProduct[];
                page: number;
                limit: number;
                total: number;
                hasMore: boolean;
              }
            | undefined,
        ) => p?.products ?? [],
      ) ?? [],
    [data],
  );

  const openEdit = (id: string) => {
    setSelectedProductId(id);
    setEditOpen(true);
  };

  const openDuplicate = (id: string) => {
    setSelectedProductId(id);
    setDuplicateOpen(true);
  };

  const openDelete = (id: string) => {
    setSelectedProductId(id);
    setdeleteOpen(true);
  };

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sentinelRef = useInfiniteScrollInContainer(
    scrollRef as React.RefObject<HTMLElement>,
    () => {
      if (hasNextPage && !isFetchingNextPage) fetchNextPage();
    },
    !!hasNextPage,
  );

  useEffect(() => {
    refetch();
  }, [trimmedQuery, refetch]);

  return (
    <div className="h-[calc(100vh-140px)] w-full flex flex-col gap-5">
      {/* HEADER CARD */}
      <Card className="w-full bg-custom-primary-bg border-0">
        <CardHeader className="flex flex-col gap-5">
          <div className="w-full flex justify-between">
            <div className="w-full flex flex-col gap-1">
              <CardTitle>Products</CardTitle>
              <CardDescription>
                View, edit, or remove items from your store
              </CardDescription>
            </div>

            <Button
              className="bg-primary-text"
              onClick={() => setCreateOpen(true)}
            >
              Add Product
            </Button>
          </div>

          <SearchInput
            setSearchQuery={setsearchQuery}
            SearchQuery={searchQuery}
            placeholder="Search for product"
          />
        </CardHeader>
      </Card>

      {/* TABLE CARD */}
      <Card className="flex-1 bg-custom-primary-bg border-0 overflow-hidden px-5">
        <CardContent className="h-full p-0">
          {ProductsLoading ? (
            <div className="w-full h-full flex items-center justify-center">
              <DotLoader color="#3b2a1a" />
            </div>
          ) : products && products.length > 0 ? (
            <div ref={scrollRef} className="h-full overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 z-10 bg-custom-primary-bg border-b">
                  <TableRow className="text-primary-text">
                    <TableHead>Image</TableHead>
                    <TableHead>ID</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Last updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">
                        <div className="h-10 w-10 flex items-center justify-start">
                          {product.ImageURL ? (
                            <Image
                              src={product.ImageURL}
                              alt="pic"
                              width={50}
                              height={50}
                              className="rounded-md"
                            />
                          ) : (
                            <Image
                              src={NoImageAddress}
                              alt="pic"
                              width={40}
                              height={40}
                              className="rounded-md"
                            />
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="font-medium">
                        {product.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {product.title}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.sku}
                      </TableCell>

                      <TableCell>
                        {product.category ? (
                          product.category.name
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            Not Assigned
                          </span>
                        )}
                      </TableCell>

                      <TableCell>{product.stock}</TableCell>
                      <TableCell>{product.status}</TableCell>

                      <TableCell>
                        {product.currency}
                        {product.totalPrice}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {formatRelativeDate(product.updatedAt)}
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                            >
                              <MoreHorizontalIcon />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={() => {
                                openEdit(product.id);
                              }}
                            >
                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onSelect={() => {
                                openDuplicate(product.id);
                              }}
                            >
                              Duplicate
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => {
                                openDelete(product.id);
                              }}
                            >
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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

              {/* Optional: end message */}
              {!hasNextPage && products.length > 0 ? (
                <div className="py-1 text-center text-sm text-muted-foreground">
                  No more products.
                </div>
              ) : null}
            </div>
          ) : (
            <div className="w-full h-full flex flex-col gap-5 items-center justify-center">
              <MdOutlineProductionQuantityLimits size={55} />
              <p className="font-sans font-thin">No products found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        {selectedProductId && (
          <EditProduct
            id={selectedProductId}
            setEditOpen={setEditOpen}
            key={selectedProductId}
          />
        )}
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <CreateProductForm setCreateOpen={setCreateOpen} />
      </Dialog>

      <Dialog open={duplicateOpen} onOpenChange={setDuplicateOpen}>
        {selectedProductId && (
          <DuplicateProductForm
            id={selectedProductId}
            setDuplicateOpen={setDuplicateOpen}
          />
        )}
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setdeleteOpen}>
        {selectedProductId && (
          <DeleteProductForm
            id={selectedProductId}
            setDeleteOpen={setdeleteOpen}
          />
        )}
      </Dialog>
    </div>
  );
}
