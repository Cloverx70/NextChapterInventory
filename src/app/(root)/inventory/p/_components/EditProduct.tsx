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
import React, { SetStateAction, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { IoSearch } from "react-icons/io5";
import toaster from "@/components/ui/toaster";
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

  cid: z.string().optional(),
});

type EditProductInputs = z.infer<typeof EditProductSchema>;

const EditProduct = ({ id, setEditOpen }: EditProductProps) => {
  const client = useQueryClient();

  const { data: Product, isLoading: ProductLoading } = useQuery({
    queryKey: ["PRODUCT", id],
    queryFn: () => GetProductById(id),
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
      cid: undefined,
      image: undefined,
    },
  });

  const { mutate: MutateUpdateProduct, isPending: UpdateProductPending } =
    useMutation({
      mutationKey: ["UPDATE-PRODUCT"],
      mutationFn: (data: EditProductInputs) =>
        UpdateProduct(
          id,
          data.status,
          data.image,
          data.title,
          data.sku,
          data.stock,
          data.wholesalePrice,
          data.profitPrice,
          data.currency,
          data.cid,
        ),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["PRODUCTS"] });

        client.invalidateQueries({ queryKey: ["PRODUCT"] });

        setEditOpen(false);
        EditProductsForm.reset();
        toaster("Success", "Updated product successfully");
      },
      onError: (e) => {
        EditProductsForm.reset();
        toaster("Error", e.message);
      },
    });

  useEffect(() => {
    if (!Product) return;

    EditProductsForm.reset({
      title: Product.title ?? "",
      sku: Product.sku ?? "",
      stock: Product.stock ?? 0,
      wholesalePrice: Number(Product.wholesalePrice) ?? 0,
      profitPrice: Number(Product.profitPrice) ?? 0,
      currency: Product.currency ?? "$",
      status: Product.status ?? "inactive",
      cid: Product.category?.id,
      image: undefined,
    });
  }, [Product]);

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
                      onRemove={() => field.onChange(undefined)}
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
                    <Select
                      value={field.value ?? ""}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <div className=" relative w-full flex items-center ">
                          <IoSearch
                            className=" absolute right-3 text-primary-text"
                            size={20}
                          />
                          <Input placeholder="Search a category" />
                        </div>
                      </SelectContent>
                    </Select>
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
                    <Select
                      value={field.value ?? ""}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose status" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="low-on-stock">
                          Low on stock
                        </SelectItem>
                        <SelectItem value="out-of-stock">
                          Out of stock
                        </SelectItem>
                      </SelectContent>
                    </Select>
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

            <Button type="submit" className=" bg-primary-text mt-5">
              {UpdateProductPending ? (
                <ClipLoader color="#f6f1ea" size={20} />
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
