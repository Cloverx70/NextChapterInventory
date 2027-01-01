"use client";

import { useMemo, useRef, useState } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Folder,
  MoreHorizontal,
  Package,
  Plus,
  Star,
  Pencil,
  Trash2,
} from "lucide-react";

import SearchInput from "@/components/SearchInput";
import { useInfiniteScrollInContainer } from "@/hooks/useInfiniteScrollInContainer";
import { formatRelativeDate, useDebounce } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import toaster from "@/components/ui/toaster";
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "./action";
import CategoryForm, {
  type CategoryFormValues,
} from "./_components/CategoryForm";
import { CategorySummary } from "@/types/inventory";

export default function CategoriesPage() {
  const client = useQueryClient();
  const [search, setSearch] = useState("");
  const query = useDebounce(search, 300).trim();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<CategorySummary | null>(null);
  const [deleting, setDeleting] = useState<CategorySummary | null>(null);

  const categoriesQuery = useInfiniteQuery({
    queryKey: ["CATEGORIES_INFINITE", query],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getCategories(query, 20, pageParam),
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    staleTime: 30_000,
  });

  const categories = useMemo(
    () => categoriesQuery.data?.pages.flatMap((page) => page.categories) ?? [],
    [categoriesQuery.data],
  );

  const total = categoriesQuery.data?.pages[0]?.total ?? 0;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useInfiniteScrollInContainer(
    scrollRef as React.RefObject<HTMLElement>,
    () => {
      if (categoriesQuery.hasNextPage && !categoriesQuery.isFetchingNextPage) {
        categoriesQuery.fetchNextPage();
      }
    },
    !!categoriesQuery.hasNextPage,
  );

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });
      await client.invalidateQueries({ queryKey: ["CATEGORIES_SELECT"] });
      setCreateOpen(false);
      toaster("Success", "Category created successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CategoryFormValues }) =>
      updateCategory(id, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });
      await client.invalidateQueries({ queryKey: ["CATEGORIES_SELECT"] });
      setEditing(null);
      toaster("Success", "Category updated successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });
      await client.invalidateQueries({ queryKey: ["CATEGORIES_SELECT"] });
      setDeleting(null);
      toaster("Success", "Category deleted successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  return (
    <div className="flex h-full min-h-[520px] flex-col gap-4">
      <Card className="shrink-0 border-border/70 bg-white shadow-sm">
        <CardHeader className="gap-5 p-4 sm:p-5 lg:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Folder className="size-5" />
              </div>
              <div>
                <CardTitle className="text-xl sm:text-2xl">
                  Categories
                </CardTitle>
                <CardDescription className="mt-1">
                  Organize the catalog without coupling category CRUD to product
                  assignment.
                </CardDescription>
              </div>
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              className="w-full bg-primary text-white hover:bg-primary-hover sm:w-auto"
            >
              <Plus className="size-4" /> Add Category
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-md">
              <SearchInput
                SearchQuery={search}
                setSearchQuery={setSearch}
                placeholder="Search categories…"
              />
            </div>
            <span className="text-sm text-secondary-text">
              {total} categories
            </span>
          </div>
        </CardHeader>
      </Card>

      <Card className="min-h-0 flex-1 overflow-hidden border-border/70 bg-white shadow-sm">
        <CardContent className="h-full p-0">
          {categoriesQuery.isLoading ? (
            <CenterText text="Loading categories…" />
          ) : categories.length === 0 ? (
            <CenterText
              text={
                query
                  ? "No categories match your search."
                  : "No categories yet."
              }
            />
          ) : (
            <div ref={scrollRef} className="h-full overflow-y-auto">
              <div className="hidden md:block">
                <div className="sticky top-0 z-10 grid grid-cols-[1.6fr_1.4fr_0.7fr_0.8fr_0.8fr_56px] gap-4 border-b border-border bg-custom-primary-bg px-6 py-3 text-xs font-semibold uppercase tracking-wide text-secondary-text">
                  <span>Category</span>
                  <span>Slug</span>
                  <span>Products</span>
                  <span>Status</span>
                  <span>Updated</span>
                  <span />
                </div>
                {categories.map((category) => (
                  <CategoryRow
                    key={category.id}
                    category={category}
                    onEdit={() => setEditing(category)}
                    onDelete={() => setDeleting(category)}
                  />
                ))}
              </div>

              <div className="space-y-3 p-3 md:hidden">
                {categories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onEdit={() => setEditing(category)}
                    onDelete={() => setDeleting(category)}
                  />
                ))}
              </div>

              <div ref={sentinelRef} className="h-10" />
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <CategoryForm
          title="Create Category"
          description="Create catalog metadata. Assign products from each product's form."
          pending={createMutation.isPending}
          onSubmit={(values) => createMutation.mutate(values)}
        />
      </Dialog>

      <Dialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        {editing && (
          <CategoryForm
            title="Edit Category"
            description="Update the category name and storefront visibility."
            initialValues={{
              name: editing.name,
              status: editing.status,
              featured: editing.featured,
            }}
            pending={updateMutation.isPending}
            onSubmit={(values) =>
              updateMutation.mutate({ id: editing.id, input: values })
            }
          />
        )}
      </Dialog>

      <Dialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Products in this category become uncategorized. Product records
              are not deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete category"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CategoryRow({
  category,
  onEdit,
  onDelete,
}: {
  category: CategorySummary;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="grid grid-cols-[1.6fr_1.4fr_0.7fr_0.8fr_0.8fr_56px] items-center gap-4 border-b border-border/60 px-6 py-4 hover:bg-custom-primary-bg/50">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Folder className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">{category.name}</p>
          {category.featured && (
            <p className="mt-1 flex items-center gap-1 text-xs text-accent-orange">
              <Star className="size-3 fill-current" /> Featured
            </p>
          )}
        </div>
      </div>
      <span className="truncate font-mono text-xs text-secondary-text">
        /{category.slug}
      </span>
      <span className="flex items-center gap-1.5">
        <Package className="size-3.5 text-secondary-text" />
        {category.productCount ?? 0}
      </span>
      <StatusBadge status={category.status} />
      <span className="text-sm text-secondary-text">
        {formatRelativeDate(category.updatedAt)}
      </span>
      <Actions onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}

function CategoryCard({
  category,
  onEdit,
  onDelete,
}: {
  category: CategorySummary;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Folder className="size-5" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{category.name}</h3>
            <p className="truncate font-mono text-xs text-secondary-text">
              /{category.slug}
            </p>
          </div>
        </div>
        <Actions onEdit={onEdit} onDelete={onDelete} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge status={category.status} />
        {category.featured && (
          <Badge className="bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/10">
            Featured
          </Badge>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-4 text-sm">
        <div>
          <p className="text-xs text-secondary-text">Products</p>
          <p className="mt-1 font-semibold">{category.productCount ?? 0}</p>
        </div>
        <div>
          <p className="text-xs text-secondary-text">Updated</p>
          <p className="mt-1 font-medium">
            {formatRelativeDate(category.updatedAt)}
          </p>
        </div>
      </div>
    </article>
  );
}

function Actions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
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
          <Pencil className="size-4" /> Edit
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 className="size-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function StatusBadge({ status }: { status: CategorySummary["status"] }) {
  return status === "active" ? (
    <Badge className="w-fit border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
      Active
    </Badge>
  ) : (
    <Badge variant="outline" className="w-fit bg-soft-bg text-secondary-text">
      Hidden
    </Badge>
  );
}

function CenterText({ text }: { text: string }) {
  return (
    <div className="flex h-full min-h-[320px] items-center justify-center p-8 text-center text-sm text-secondary-text">
      {text}
    </div>
  );
}
