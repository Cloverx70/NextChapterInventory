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
import { ClipLoader } from "react-spinners";
import { CreateProduct } from "../action";
import FilePicker from "@/components/ui/filePicker";
import { GetAllCategories } from "../../c/action";
import { Input } from "@/components/ui/input";
import { IoSearch } from "react-icons/io5";
import { SimpleSelect } from "@/components/simpleSelect";
import toaster from "@/components/ui/toaster";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const CreateProductSchema = z.object({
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
  removeImage: z.boolean().optional(),
  cid: z.string().optional(),
});

export type CreateProductInputs = z.infer<typeof CreateProductSchema>;

interface CreateProductFormProps {
  setCreateOpen: React.Dispatch<SetStateAction<boolean>>;
}

const CreateProductForm = ({ setCreateOpen }: CreateProductFormProps) => {
  const client = useQueryClient();

  const CreateProductsForm = useForm<CreateProductInputs>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: {
      title: "",
      sku: "",
      stock: 0,
      wholesalePrice: 0.0,
      profitPrice: 0.0,
      image: undefined,
      currency: "$",
      cid: undefined,
    },
  });

  const { mutate: CreateProductMutation, isPending: CreateProductPending } =
    useMutation({
      mutationKey: ["CREATE-PRODUCT"],
      mutationFn: (data: CreateProductInputs) =>
        CreateProduct(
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
        client.invalidateQueries({ queryKey: ["PRODUCTS_INFINITE"] });
        setCreateOpen(false);
        CreateProductsForm.reset();
        toaster("Success", "Created product successfully");
      },
      onError: (e) => {
        CreateProductsForm.reset();
        toaster("Error", e.message);
      },
    });

  const { data, isLoading: CategoriesLoading } = useQuery({
    queryKey: ["CATEGORIES"],
    queryFn: () => GetAllCategories("", 1000, 1),
    refetchOnMount: "always",
    staleTime: 0,
  });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create Product</DialogTitle>
        <DialogDescription>
          Create products, pricing, stock, and media. Product is saved
          immediately after confirmation.
        </DialogDescription>
      </DialogHeader>
      <Form {...CreateProductsForm}>
        <form
          onSubmit={CreateProductsForm.handleSubmit((data) =>
            CreateProductMutation(data),
          )}
          className=" flex flex-col gap-2"
        >
          <FormField
            control={CreateProductsForm.control}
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
                      CreateProductsForm.setValue("removeImage", true);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={CreateProductsForm.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input {...field} type="text" placeholder="Product title" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={CreateProductsForm.control}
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
            control={CreateProductsForm.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sku</FormLabel>
                <FormControl>
                  <Input {...field} type="text" placeholder="SKU" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={CreateProductsForm.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stock</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Stock"
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className=" w-full  flex justify-between">
            <FormField
              control={CreateProductsForm.control}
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
              control={CreateProductsForm.control}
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
            control={CreateProductsForm.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="$" defaultValue={"$"} />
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
            onClick={() => console.log(CreateProductsForm.formState.errors)}
            className=" bg-primary-text mt-5"
          >
            {CreateProductPending ? (
              <ClipLoader color="#f6f1ea" size={20} />
            ) : (
              "Create"
            )}
          </Button>
        </form>
      </Form>
    </DialogContent>
  );
};

export default CreateProductForm;
