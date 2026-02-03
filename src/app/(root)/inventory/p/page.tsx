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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import CreateProductForm from "./_components/CreateProduct";
import DeleteProductForm from "./_components/DeleteProduct";
import { Dialog } from "@/components/ui/dialog";
import { DotLoader } from "react-spinners";
import DuplicateProductForm from "./_components/DuplicateProduct";
import EditProduct from "./_components/EditProduct";
import { GetAllProducts } from "./action";
import Image from "next/image";
import { IoMdImage } from "react-icons/io";
import { MdOutlineProductionQuantityLimits } from "react-icons/md";
import { MoreHorizontalIcon } from "lucide-react";
import { NoImageAddress } from "@/lib/constants";
import SearchInput from "@/components/SearchInput";
import { useDebounce } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";

export default function ProductsPage() {
  //Dialog States
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [deleteOpen, setdeleteOpen] = useState(false);

  //Search Query
  const [searchQuery, setsearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 300);

  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );

  const { data: Products, isLoading: ProductsLoading } = useQuery({
    queryKey: ["PRODUCTS", trimmedQuery],
    queryFn: () => GetAllProducts(trimmedQuery),
  });

  //On open dialogue functions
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

  return (
    <div className="w-full h-full flex">
      <Card className="w-full h-full bg-custom-primary-bg border-0 flex flex-col">
        <CardHeader className="flex justify-between">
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
        </CardHeader>

        <SearchInput
          setSearchQuery={setsearchQuery}
          SearchQuery={searchQuery}
        />

        <CardContent className="flex-1 overflow-y-auto flex flex-col gap-5">
          {ProductsLoading ? (
            <div className="w-full h-full flex items-center justify-center">
              <DotLoader color="#3b2a1a" />
            </div>
          ) : Products && Products.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="text-primary-text">
                  <TableHead>Image</TableHead>
                  <TableHead>ID</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {Products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium flex items-center justify-start">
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
                    </TableCell>

                    <TableCell className="font-medium">{product.id}</TableCell>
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
                      {new Date(product.updatedAt).toLocaleDateString()}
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
                            onSelect={(e) => {
                              e.preventDefault();
                              openEdit(product.id);
                            }}
                          >
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              openDuplicate(product.id);
                            }}
                          >
                            Duplicate
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            variant="destructive"
                            onSelect={(e) => {
                              e.preventDefault();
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
