import { ClipLoader, DotLoader } from "react-spinners";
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
import { GetAllProducts, GetAllProductsUncategorized } from "../../p/action";
import { GetCategoryById, UpdateCategory } from "../action";
import React, { SetStateAction, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductsMultiSelectField } from "./ProductMultiSelectField";
import { SimpleSelect } from "@/components/simpleSelect";
import toaster from "@/components/ui/toaster";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface EditCategoryProps {
  id: string;
  dialoguestate: {
    edit: boolean;
    create: boolean;
    delete: boolean;
  };
  setdialoguestate: React.Dispatch<
    SetStateAction<{
      edit: boolean;
      create: boolean;
      delete: boolean;
    }>
  >;
}

const EditCategorySchema = z.object({
  name: z.string().min(5, "Name must be at least 5 characters long").optional(),
  featured: z.enum(["true", "false"]).optional(),
  status: z.enum(["active", "hidden"]).optional(),
  products: z.array(z.string()).optional(),
});

type EditCategoryInputs = z.infer<typeof EditCategorySchema>;

const EditCategoryDialog = ({
  id,
  setdialoguestate,
  dialoguestate,
}: EditCategoryProps) => {
  const client = useQueryClient();

  const { data: Category, isLoading: CategoryLoading } = useQuery({
    queryKey: ["CATEGORY", id],
    queryFn: () => GetCategoryById(id),
    enabled: !!id,
    refetchOnMount: "always",
    staleTime: 0,
  });

  const { data: Products, isLoading: ProductsLoading } = useQuery({
    queryKey: ["PRODUCTS"],
    queryFn: () => GetAllProducts("", 1000, 1),
  });

  const EditCategoryForm = useForm<EditCategoryInputs>({
    resolver: zodResolver(EditCategorySchema),
    defaultValues: {
      name: undefined,
      featured: undefined,
      status: "hidden",
      products: [],
    },
  });

  const IsDirtyField = EditCategoryForm.formState.dirtyFields;

  const { mutate: MutateUpdateCategory, isPending: UpdateCategoryPending } =
    useMutation({
      mutationKey: ["UPDATE-CATEGORY"],
      mutationFn: (data: EditCategoryInputs) =>
        UpdateCategory(
          id,
          IsDirtyField.name ? data.name : undefined,
          !IsDirtyField.featured
            ? undefined
            : data.featured === "true"
              ? true
              : false,
          IsDirtyField.status ? data.status : undefined,
          IsDirtyField.products ? data.products : undefined,
        ),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["CATEGORY"] });
        client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });

        setdialoguestate({ ...dialoguestate, edit: false });
        EditCategoryForm.reset();

        toaster("Success", "Updated Category successfully");
      },
      onError: (e) => {
        EditCategoryForm.clearErrors();
        toaster("Error", e.message);
      },
    });

  useEffect(() => {
    if (!Category) return;

    EditCategoryForm.reset({
      name: Category.name ?? "",
      status: Category.status ?? "hidden",
      featured: Category.featured ? "true" : "false",
      products: Category.products.map((p) => p.id) ?? [],
    });
  }, [Category]);

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Edit Category</DialogTitle>
        <DialogDescription>
          Edit Category details, pricing, stock, and media. Changes are saved
          immediately after confirmation.
        </DialogDescription>
      </DialogHeader>

      {!CategoryLoading && Category ? (
        <Form {...EditCategoryForm}>
          <form
            onSubmit={EditCategoryForm.handleSubmit((data) =>
              MutateUpdateCategory(data),
            )}
            className=" flex flex-col gap-2"
          >
            <FormField
              control={EditCategoryForm.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      placeholder="Category Name"
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditCategoryForm.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      value={field.value ?? "hidden"}
                      onChange={(v) => field.onChange(v)}
                      placeholder="Select status"
                      options={
                        CategoryLoading
                          ? [
                              {
                                value: "loading",
                                label: "Loading...",
                                disabled: true,
                              },
                            ]
                          : [
                              { value: "hidden", label: "Hidden" },
                              { value: "active", label: "Active" },
                            ]
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditCategoryForm.control}
              name="featured"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Featured</FormLabel>
                  <FormControl>
                    <SimpleSelect
                      searchBar={false}
                      value={field.value ?? "true"}
                      onChange={(v) => field.onChange(v)}
                      placeholder="Select Featured Status"
                      options={
                        CategoryLoading
                          ? [
                              {
                                value: "loading",
                                label: "Loading...",
                                disabled: true,
                              },
                            ]
                          : [
                              { value: "true", label: "Featured" },
                              { value: "false", label: "Not Featured" },
                            ]
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={EditCategoryForm.control}
              name="products"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Products</FormLabel>
                  <FormControl>
                    {!ProductsLoading && Products ? (
                      <ProductsMultiSelectField
                        products={Products.products}
                        value={field.value ?? []}
                        onChange={field.onChange}
                      />
                    ) : (
                      <DotLoader />
                    )}
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={
                Object.keys(IsDirtyField).length === 0 || UpdateCategoryPending
              }
              className=" bg-primary-text mt-5 disabled:bg-muted disabled:text-muted-foreground"
            >
              {UpdateCategoryPending ? (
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

export default EditCategoryDialog;
