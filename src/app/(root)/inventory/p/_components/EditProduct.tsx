import { ClipLoader, DotLoader } from "react-spinners";
import { Controller, useForm } from "react-hook-form";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { GetProductById, UpdateProduct } from "../action";
import React, { SetStateAction, useEffect, useMemo, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import FilePicker from "@/components/ui/filePicker";
import { GetAllCategories } from "../../c/action";
import { Input } from "@/components/ui/input";
import { IoSearch } from "react-icons/io5";
import { SimpleSelect } from "@/components/simpleSelect";
import toaster from "@/components/ui/toaster";
import { useDebounce } from "@/lib/utils";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

interface EditProductProps {
  id: string;
  setEditOpen: React.Dispatch<SetStateAction<boolean>>;
}

const EditProductSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long"),
  image: z
    .instanceof(File)
    .optional()
    .refine((file) => !file || file.size <= MAX_SIZE, "Max file size is 5MB")
    .refine(
      (file) => !file || ACCEPTED_TYPES.includes(file.type),
      "Only PNG/JPG/WEBP allowed",
    ),

  sku: z.string().min(5, "Title must be at least 5 characters long"),
  stock: z.number().min(0),
  wholesalePrice: z.number().min(0.1).positive(),
  profitPrice: z.number().min(0.1).positive(),
  currency: z.enum(["$", "€"]),
  status: z.enum(["inactive", "active", "out-of-stock", "low-on-stock"]),
  removeImage: z.boolean().optional(),
  cid: z.string().optional(),
});

export type EditProductInputs = z.infer<typeof EditProductSchema>;

const EditProduct = ({ id, setEditOpen }: EditProductProps) => {
  const client = useQueryClient();

  const { data: Product, isLoading: ProductLoading } = useQuery({
    queryKey: ["PRODUCT", id],
    queryFn: () => GetProductById(id),
    enabled: !!id,
    refetchOnMount: "always",
    staleTime: 0,
  });

  const [searchQuery, setsearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 300);

  const trimmedQuery = useMemo(() => debouncedQuery.trim(), [debouncedQuery]);

  const { data, isLoading: CategoriesLoading } = useQuery({
    queryKey: ["CATEGORIES", trimmedQuery],
    queryFn: () => GetAllCategories(trimmedQuery, 1000, 1),
    enabled: !!id,
    refetchOnMount: "always",
    staleTime: 0,
  });

  const EditProductsForm = useForm<EditProductInputs>({
    resolver: zodResolver(EditProductSchema),
    defaultValues: {
      title: "",
      sku: "",
      stock: 0,
      wholesalePrice: 0.0,
      profitPrice: 0.0,
      currency: "$",
      status: "inactive",
      cid: "none",
      image: undefined,
    },
  });

  const IsDirtyField = EditProductsForm.formState.dirtyFields;

  const { mutate: MutateUpdateProduct, isPending: UpdateProductPending } =
    useMutation({
      mutationKey: ["UPDATE-PRODUCT"],
      mutationFn: (data: EditProductInputs) =>
        UpdateProduct(
          id,
          IsDirtyField.removeImage ? data.removeImage : undefined,
          IsDirtyField.status ? data.status : undefined,
          IsDirtyField.image ? data.image : undefined,
          IsDirtyField.title ? data.title : undefined,
          IsDirtyField.sku ? data.sku : undefined,
          IsDirtyField.stock ? data.stock : undefined,
          IsDirtyField.wholesalePrice ? data.wholesalePrice : undefined,
          IsDirtyField.profitPrice ? data.profitPrice : undefined,
          IsDirtyField.currency ? data.currency : undefined,
          !IsDirtyField ? undefined : data.cid === "none" ? null : data.cid,
        ),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["PRODUCTS_INFINITE"] });

        client.invalidateQueries({ queryKey: ["PRODUCT"] });

        setEditOpen(false);
        EditProductsForm.reset();
        toaster("Success", "Updated product successfully");
      },
      onError: (e) => {
        EditProductsForm.clearErrors();
        toaster("Error", e.message);
      },
    });

  useEffect(() => {
    if (!Product) return;
    if (!data?.categories) return;

    EditProductsForm.reset({
      title: Product.title ?? "",
      sku: Product.sku ?? "",
      stock: Product.stock ?? 0,
      wholesalePrice: Number(Product.wholesalePrice) ?? 0,
      profitPrice: Number(Product.profitPrice) ?? 0,
      currency: Product.currency ?? "$",
      status: Product.status ?? "inactive",
      cid: Product.category?.id ?? "none",
      removeImage: false,
      image: undefined,
    });
  }, [Product, data?.categories]);

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit Product</DialogTitle>
        <DialogDescription>
          Edit product details, pricing, stock, and media. Changes are saved
          immediately after confirmation.
        </DialogDescription>
      </DialogHeader>

      {!ProductLoading && Product ? (
        <Form {...EditProductsForm}>
          <form
            onSubmit={EditProductsForm.handleSubmit((data) =>
              MutateUpdateProduct(data),
            )}
            className=" flex flex-col gap-2"
          >
            <FormField
              control={EditProductsForm.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>File</FormLabel>
                  <FormControl>
                    <FilePicker
                      file={field.value}
                      onFileSelect={(f) => field.onChange(f)}
                      onRemove={() => {
                        field.onChange(undefined);
                        EditProductsForm.setValue("removeImage", true);
                      }}
                      url={Product.ImageURL}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditProductsForm.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="Product title"
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditProductsForm.control}
              name="cid"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={true}
                      value={field.value ?? "none"}
                      onChange={(v) => field.onChange(v)}
                      placeholder="Select Category"
                      searchQuery={searchQuery}
                      setSearchQuery={setsearchQuery}
                      options={
                        CategoriesLoading
                          ? [
                              {
                                value: "loading",
                                label: "Loading...",
                                disabled: true,
                              },
                            ]
                          : [
                              { value: "none", label: "No category" },
                              ...(data?.categories ?? []).map((c) => ({
                                value: c.id,
                                label: c.name,
                              })),
                            ]
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditProductsForm.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      value={field.value}
                      onChange={(v) => field.onChange(v)}
                      placeholder="Select status"
                      options={
                        ProductLoading
                          ? [
                              {
                                value: "loading",
                                label: "Loading...",
                                disabled: true,
                              },
                            ]
                          : [
                              { value: "inactive", label: "Inactive" },
                              { value: "active", label: "Active" },
                              { value: "out-of-stock", label: "Out of stock" },
                              { value: "low-on-stock", label: "Low on stock" },
                            ]
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={EditProductsForm.control}
              name="sku"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Sku</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="SKU"
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditProductsForm.control}
              name="stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stock</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      step="1"
                      placeholder="Stock"
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        field.onChange(v === "" ? undefined : Number(v));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className=" w-full  flex justify-between">
              <FormField
                control={EditProductsForm.control}
                name="wholesalePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wholesale Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        inputMode="decimal"
                        placeholder="Price"
                        className=" w-full"
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          field.onChange(v === "" ? undefined : Number(v));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={EditProductsForm.control}
                name="profitPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profit Price</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        step="0.01"
                        inputMode="decimal"
                        placeholder="Price"
                        className=" w-full"
                        value={field.value ?? ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          field.onChange(v === "" ? undefined : Number(v));
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={EditProductsForm.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Currency</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={"Select currency"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="$">US Dollars ($)</SelectItem>
                        <SelectItem value="€">European Euro (€)</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className=" bg-primary-text mt-5 disabled:bg-muted disabled:text-muted-foreground"
              disabled={
                Object.keys(IsDirtyField).length === 0 || UpdateProductPending
              }
              onClick={() =>
                console.log(EditProductsForm.getValues("removeImage"))
              }
            >
              {UpdateProductPending ? (
                <ClipLoader color="#000000" size={20} />
              ) : (
                "Save"
              )}
            </Button>
          </form>
        </Form>
      ) : (
        <div className=" py-20 flex items-center justify-center">
          <DotLoader color="#3b2a1a" />
        </div>
      )}
    </DialogContent>
  );
};

export default EditProduct;
