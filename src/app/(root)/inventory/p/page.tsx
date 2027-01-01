"use client";

import {
  Boxes,
  Copy,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Product, ProductInput, StockRecountInput } from "@/types/inventory";
import {
  createProduct,
  deleteProduct,
  duplicateProduct,
  getProduct,
  getProducts,
  recountStock,
  updateProduct,
} from "./action";
import { formatRelativeDate, useDebounce } from "@/lib/utils";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiInbox } from "react-icons/fi";
import { GoInbox } from "react-icons/go";
import Image from "next/image";
import { NoImageAddress } from "@/lib/constants";
import ProductForm from "./_components/ProductForm";
import SearchInput from "@/components/SearchInput";
import StockRecountForm from "./_components/StockRecountForm";
import toaster from "@/components/ui/toaster";
import { useInfiniteScrollInContainer } from "@/hooks/useInfiniteScrollInContainer";

export default function ProductsPage() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const query = useDebounce(search, 300).trim();
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [StockRecountId, setStockRecountId] = useState<string | null>(null);

  const [duplicateTarget, setDuplicateTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const productsQuery = useInfiniteQuery({
    queryKey: ["PRODUCTS_INFINITE", query],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getProducts(query, 20, pageParam),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    staleTime: 20_000,
  });

  const products = useMemo(
    () => productsQuery.data?.pages.flatMap((page) => page.products) ?? [],
    [productsQuery.data],
  );
  const total = productsQuery.data?.pages[0]?.total ?? 0;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useInfiniteScrollInContainer(
    scrollRef as React.RefObject<HTMLElement>,
    () => {
      if (productsQuery.hasNextPage && !productsQuery.isFetchingNextPage) {
        productsQuery.fetchNextPage();
      }
    },
    !!productsQuery.hasNextPage,
  );

  const productQuery = useQuery({
    queryKey: ["PRODUCT", editId],
    queryFn: () => getProduct(editId!),
    enabled: !!editId,
  });

  const stockRecountProductQuery = useQuery({
    queryKey: ["PRODUCT", "STOCK_RECOUNT", StockRecountId],
    queryFn: () => getProduct(StockRecountId!),
    enabled: !!StockRecountId,
  });

  const refreshProducts = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["PRODUCTS_INFINITE"] }),
      client.invalidateQueries({ queryKey: ["PRODUCT"] }),
      client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: ({ input, image }: { input: ProductInput; image?: File }) =>
      createProduct(input, image),
    onSuccess: async () => {
      await refreshProducts();
      setCreateOpen(false);
      toaster("Success", "Product created successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      input,
      image,
    }: {
      id: string;
      input: ProductInput;
      image?: File;
    }) => updateProduct(id, input, image),
    onSuccess: async () => {
      await refreshProducts();
      setEditId(null);
      toaster("Success", "Product updated successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const RecountStockMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: StockRecountInput }) =>
      recountStock(id, input),
    onSuccess: async () => {
      await refreshProducts();
      setStockRecountId(null);
      toaster("Success", "Recounted stock successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const duplicateMutation = useMutation({
    mutationFn: duplicateProduct,
    onSuccess: async () => {
      await refreshProducts();
      setDuplicateTarget(null);
      toaster("Success", "Product duplicated successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: async () => {
      await refreshProducts();
      setDeleteTarget(null);
      toaster("Success", "Product deleted successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  return (
    <div className="flex h-full min-h-[560px] flex-col gap-4">
      <Card className="shrink-0 border-border/70 bg-white shadow-sm">
        <CardHeader className="gap-5 p-4 sm:p-5 lg:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Package className="size-5" />
              </div>
              <div>
                <CardTitle className="text-xl sm:text-2xl">Products</CardTitle>
                <CardDescription className="mt-1">
                  Manage stock, cost, selling price and availability with
                  derived profit and stock health.
                </CardDescription>
              </div>
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              className="w-full bg-primary text-white hover:bg-primary-hover sm:w-auto"
            >
              <Plus className="size-4" /> Add Product
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-md">
              <SearchInput
                SearchQuery={search}
                setSearchQuery={setSearch}
                placeholder="Search products…"
              />
            </div>
            <span className="flex items-center gap-2 text-sm text-secondary-text">
              <Boxes className="size-4" /> {total} products
            </span>
          </div>
        </CardHeader>
      </Card>

      <Card className="min-h-0 flex-1 overflow-hidden border-border/70 bg-white shadow-sm">
        <CardContent className="h-full p-0">
          {productsQuery.isLoading ? (
            <CenterText text="Loading products…" />
          ) : products.length === 0 ? (
            <CenterText
              text={
                query ? "No products match your search." : "No products yet."
              }
            />
          ) : (
            <div ref={scrollRef} className="h-full overflow-y-auto">
              <div className="hidden min-w-[1120px] md:block">
                <div className="sticky top-0 z-10 grid grid-cols-[64px_1.6fr_1fr_1fr_0.8fr_0.9fr_1fr_0.8fr_56px] gap-4 border-b border-border bg-custom-primary-bg px-6 py-3 text-xs font-semibold uppercase tracking-wide text-secondary-text">
                  <span>Cover</span>
                  <span>Product</span>
                  <span>Category</span>
                  <span>Stock</span>
                  <span>State</span>
                  <span>Cost</span>
                  <span>Selling / Profit</span>
                  <span>Updated</span>
                  <span />
                </div>
                {products.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    onEdit={() => setEditId(product.id)}
                    onStockRecount={() => setStockRecountId(product.id)}
                    onDuplicate={() => setDuplicateTarget(product)}
                    onDelete={() => setDeleteTarget(product)}
                  />
                ))}
              </div>

              <div className="space-y-3 p-3 md:hidden">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onEdit={() => setEditId(product.id)}
                    onDuplicate={() => setDuplicateTarget(product)}
                    onStockRecount={() => setStockRecountId(product.id)}
                    onDelete={() => setDeleteTarget(product)}
                  />
                ))}
              </div>

              <div ref={sentinelRef} className="h-10" />
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        {createOpen && (
          <ProductForm
            mode="create"
            pending={createMutation.isPending}
            onSubmit={(input, image) => createMutation.mutate({ input, image })}
          />
        )}
      </Dialog>

      <Dialog open={!!editId} onOpenChange={(open) => !open && setEditId(null)}>
        {editId && productQuery.data && (
          <ProductForm
            mode="edit"
            product={productQuery.data}
            pending={updateMutation.isPending}
            onSubmit={(input, image) =>
              updateMutation.mutate({ id: editId, input, image })
            }
          />
        )}
      </Dialog>

      {/* stock recount form*/}
      <Dialog
        open={!!StockRecountId}
        onOpenChange={(open) => !open && setStockRecountId(null)}
      >
        {StockRecountId && (
          <>
            {stockRecountProductQuery.isLoading ? (
              <DialogContent>
                <div className="flex min-h-32 items-center justify-center text-sm text-secondary-text">
                  Loading product information...
                </div>
              </DialogContent>
            ) : stockRecountProductQuery.isError ? (
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Unable to load product</DialogTitle>
                  <DialogDescription>
                    Something went wrong while retrieving this product.
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            ) : stockRecountProductQuery.data ? (
              <StockRecountForm
                product={stockRecountProductQuery.data}
                pending={false}
                onSubmit={(input) => {
                  RecountStockMutation.mutate({ id: StockRecountId, input });
                }}
              />
            ) : null}
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={!!duplicateTarget}
        onOpenChange={(open) => !open && setDuplicateTarget(null)}
        title="Duplicate Product"
        description="Create a duplicate using your current backend duplication behavior."
        actionLabel="Duplicate"
        pending={duplicateMutation.isPending}
        onConfirm={() =>
          duplicateTarget && duplicateMutation.mutate(duplicateTarget.id)
        }
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Product"
        description="This uses your current backend delete behavior. Products referenced by historical orders should be protected by the database relationship."
        actionLabel="Delete"
        destructive
        pending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </div>
  );
}

function ProductRow({
  product,
  onEdit,
  onDuplicate,
  onStockRecount,
  onDelete,
}: {
  product: Product;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onStockRecount: () => void;
}) {
  return (
    <div className="grid grid-cols-[64px_1.6fr_1fr_1fr_0.8fr_0.9fr_1fr_0.8fr_56px] items-center gap-4 border-b border-border/60 px-6 py-4 hover:bg-custom-primary-bg/50">
      <ProductImage product={product} />
      <div className="min-w-0">
        <p className="truncate font-semibold">{product.title}</p>
        <p className="mt-1 truncate font-mono text-xs text-secondary-text">
          {product.sku}
        </p>
      </div>
      <span className="flex min-w-0 items-center gap-1.5 truncate text-sm">
        <Tag className="size-3.5 shrink-0 text-secondary-text" />
        {product.category?.name ?? "Uncategorized"}
      </span>
      <div>
        <p className="font-semibold">{product.stock}</p>
        <p className="text-xs text-secondary-text">
          threshold {product.lowStockThreshold}
        </p>
      </div>
      <StockBadge product={product} />
      <span className="font-medium">
        {money(product.currency, product.costPrice)}
      </span>
      <div>
        <p className="font-semibold">
          {money(product.currency, product.sellingPrice)}
        </p>
        <p className="text-xs text-success">
          +{money(product.currency, product.unitProfit)} ·{" "}
          {product.marginPercent.toFixed(1)}%
        </p>
      </div>
      <span className="text-sm text-secondary-text">
        {formatRelativeDate(product.updatedAt)}
      </span>
      <ProductActions
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onStockRecount={onStockRecount}
      />
    </div>
  );
}

function ProductCard({
  product,
  onEdit,
  onDuplicate,
  onDelete,
  onStockRecount,
}: {
  product: Product;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onStockRecount: () => void;
}) {
  return (
    <article className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <ProductImage product={product} mobile />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="line-clamp-2 font-semibold">{product.title}</h3>
              <p className="mt-1 truncate font-mono text-xs text-secondary-text">
                {product.sku}
              </p>
            </div>
            <ProductActions
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onStockRecount={onStockRecount}
              onDelete={onDelete}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <AvailabilityBadge status={product.status} />
            <StockBadge product={product} />
          </div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border/60 pt-4 text-sm">
        <Info
          label="Selling"
          value={money(product.currency, product.sellingPrice)}
          strong
        />
        <Info label="Cost" value={money(product.currency, product.costPrice)} />
        <Info
          label="Profit"
          value={`${money(product.currency, product.unitProfit)} (${product.marginPercent.toFixed(1)}%)`}
        />
        <Info
          label="Category"
          value={product.category?.name ?? "Uncategorized"}
        />
      </div>
    </article>
  );
}

function ProductImage({
  product,
  mobile = false,
}: {
  product: Product;
  mobile?: boolean;
}) {
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-xl border border-border/70 bg-custom-primary-bg ${mobile ? "size-20" : "size-11"}`}
    >
      <Image
        src={product.ImageURL || NoImageAddress}
        alt={product.title}
        fill
        sizes={mobile ? "80px" : "44px"}
        className="object-cover"
      />
    </div>
  );
}

function ProductActions({
  onEdit,
  onDuplicate,
  onDelete,
  onStockRecount,
}: {
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onStockRecount: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onEdit}>
          <Pencil className="size-4" /> Product Information
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onStockRecount}>
          <FiInbox className="size-4" /> Inventory Management
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onDuplicate}>
          <Copy className="size-4" /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 className="size-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AvailabilityBadge({ status }: { status: Product["status"] }) {
  return status === "active" ? (
    <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
      Active
    </Badge>
  ) : (
    <Badge variant="outline" className="bg-soft-bg text-secondary-text">
      Inactive
    </Badge>
  );
}

function StockBadge({ product }: { product: Product }) {
  if (product.stockState === "out-of-stock")
    return (
      <Badge className="w-fit border border-red-200 bg-red-50 text-red-700 hover:bg-red-50">
        Out of stock
      </Badge>
    );
  if (product.stockState === "low-stock")
    return (
      <Badge className="w-fit border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-50">
        Low · {product.stock}
      </Badge>
    );
  return (
    <Badge className="w-fit border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
      In stock · {product.stock}
    </Badge>
  );
}

function Info({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-secondary-text">
        {label}
      </p>
      <p
        className={`mt-1 truncate ${strong ? "font-semibold" : "font-medium"}`}
      >
        {value}
      </p>
    </div>
  );
}

function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onConfirm,
  pending,
  destructive = false,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  onConfirm: () => void;
  pending: boolean;
  destructive?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Working…" : actionLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CenterText({ text }: { text: string }) {
  return (
    <div className="flex h-full min-h-[320px] items-center justify-center p-8 text-center text-sm text-secondary-text">
      {text}
    </div>
  );
}

function money(currency: string, value: number) {
  return `${currency}${Number(value).toFixed(2)}`;
}
