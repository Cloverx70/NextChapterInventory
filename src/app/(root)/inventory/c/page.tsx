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
import { GetAllCategories, ICategory } from "./action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRelativeDate, useDebounce } from "@/lib/utils";
import { useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import CreateCategoryDialog from "./_components/CreateCategory";
import DeleteCategoryForm from "./_components/DeleteCategory";
import { Dialog } from "@/components/ui/dialog";
import { DotLoader } from "react-spinners";
import EditCategoryDialog from "./_components/EditCategory";
import { MoreHorizontalIcon } from "lucide-react";
import SearchInput from "@/components/SearchInput";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInfiniteScrollInContainer } from "@/hooks/useInfiniteScrollInContainer";

export default function CategoriesPage() {
  const [selectedProductId, setselectedProductId] = useState<
    string | undefined
  >(undefined);

  const [dialoguestate, setdialoguestate] = useState({
    edit: false,
    create: false,
    delete: false,
  });

  const [searchQuery, setsearchQuery] = useState<string>("");
  const debouncedQuery = useDebounce(searchQuery, 300);
  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const {
    data,
    isLoading: categoriesLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["CATEGORIES_INFINITE", trimmedQuery],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => GetAllCategories(trimmedQuery, 20, pageParam),
    getNextPageParam: (lastPage) =>
      lastPage?.hasMore ? (lastPage.page ?? 1) + 1 : undefined,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const categories = useMemo(
    () =>
      data?.pages.flatMap(
        (
          p:
            | {
                categories: ICategory[];
                page: number;
                limit: number;
                total: number;
                hasMore: boolean;
              }
            | undefined,
        ) => p?.categories ?? [],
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
            <div className="flex flex-col gap-1">
              <CardTitle>Categories</CardTitle>
              <CardDescription>
                Organize your products by category and manage visibility
              </CardDescription>
            </div>

            <Button
              className="bg-primary-text"
              onClick={() =>
                setdialoguestate({ ...dialoguestate, create: true })
              }
            >
              Add Category
            </Button>
          </div>

          <SearchInput
            setSearchQuery={setsearchQuery}
            SearchQuery={searchQuery}
            placeholder={"Search for category"}
          />
        </CardHeader>
      </Card>

      {/* TABLE CARD */}
      <Card className="flex-1 bg-custom-primary-bg border-0 overflow-hidden px-5">
        <CardContent className="h-full p-0">
          {categoriesLoading ? (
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
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {categories?.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">{cat.id}</TableCell>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {cat.slug}
                      </TableCell>
                      <TableCell>{cat.products?.length}</TableCell>
                      <TableCell>{cat.status}</TableCell>
                      <TableCell>{cat.featured ? "yes" : "no"}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatRelativeDate(cat.createdAt)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatRelativeDate(cat.updatedAt)}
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
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.preventDefault();
                                setselectedProductId(cat.id);
                                setdialoguestate({
                                  ...dialoguestate,
                                  edit: true,
                                });
                              }}
                            >
                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              variant="destructive"
                              onClick={(e) => {
                                e.preventDefault();
                                setselectedProductId(cat.id);
                                setdialoguestate({
                                  ...dialoguestate,
                                  delete: true,
                                });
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

              {!hasNextPage && categories.length > 0 ? (
                <div className="py-1 text-center text-sm text-muted-foreground">
                  No more categories.
                </div>
              ) : null}
            </div>
          )}
        </CardContent>
      </Card>

      {/* EDIT DIALOG */}
      <Dialog
        open={dialoguestate.edit}
        onOpenChange={(open) =>
          setdialoguestate({ ...dialoguestate, edit: open })
        }
      >
        {selectedProductId && (
          <EditCategoryDialog
            id={selectedProductId}
            dialoguestate={dialoguestate}
            setdialoguestate={setdialoguestate}
            key={selectedProductId}
          />
        )}
      </Dialog>

      {/* DELETE DIALOG */}
      <Dialog
        open={dialoguestate.delete}
        onOpenChange={(open) =>
          setdialoguestate({ ...dialoguestate, delete: open })
        }
      >
        {selectedProductId && (
          <DeleteCategoryForm
            id={selectedProductId}
            dialoguestate={dialoguestate}
            setdialoguestate={setdialoguestate}
            key={selectedProductId}
          />
        )}
      </Dialog>

      {/* CREATE DIALOG */}
      <Dialog
        open={dialoguestate.create}
        onOpenChange={(open) =>
          setdialoguestate({ ...dialoguestate, create: open })
        }
      >
        <CreateCategoryDialog
          dialoguestate={dialoguestate}
          setdialoguestate={setdialoguestate}
        />
      </Dialog>
    </div>
  );
}
