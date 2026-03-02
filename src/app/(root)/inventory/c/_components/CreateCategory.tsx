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
import React, { SetStateAction } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { CreateCategory } from "../action";
import { GetAllProducts } from "../../p/action";
import { Input } from "@/components/ui/input";
import { ProductsMultiSelectField } from "./ProductMultiSelectField";
import { SimpleSelect } from "@/components/simpleSelect";
import toaster from "@/components/ui/toaster";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface CreateCategoryProps {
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

const CreateCategorySchema = z.object({
  name: z.string().min(5, "Name must be at least 5 characters long"),
  featured: z.enum(["true", "false"]),
  status: z.enum(["active", "hidden"]),
  products: z.array(z.string()),
});

type CreateCategoryInputs = z.infer<typeof CreateCategorySchema>;

const CreateCategoryDialog = ({
  setdialoguestate,
  dialoguestate,
}: CreateCategoryProps) => {
  const client = useQueryClient();

  const { data: Products, isLoading: ProductsLoading } = useQuery({
    queryKey: ["PRODUCTS"],
    queryFn: () => GetAllProducts("", 1000, 1),
  });

  const CreateCategoryForm = useForm<CreateCategoryInputs>({
    resolver: zodResolver(CreateCategorySchema),
    defaultValues: {
      name: "",
      featured: "false",
      status: "hidden",
      products: [],
    },
  });

  const IsDirtyField = CreateCategoryForm.formState.dirtyFields;

  const { mutate: MutateCreateCategory, isPending: CreateCategoryPending } =
    useMutation({
      mutationKey: ["CREATE-CATEGORY"],
      mutationFn: (data: CreateCategoryInputs) =>
        CreateCategory(
          data.name,
          data.featured === "true" ? true : false,
          data.status,
          data.products,
        ),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });

        setdialoguestate({ ...dialoguestate, create: false });
        CreateCategoryForm.reset();

        toaster("Success", "Created Category successfully");
      },
      onError: (e) => {
        CreateCategoryForm.clearErrors();
        toaster("Error", e.message);
      },
    });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create Category</DialogTitle>
        <DialogDescription>
          Create a new category. Choose its status, featured flag, and assign
          products.
        </DialogDescription>
      </DialogHeader>

      <Form {...CreateCategoryForm}>
        <form
          onSubmit={CreateCategoryForm.handleSubmit((data) =>
            MutateCreateCategory(data),
          )}
          className="flex flex-col gap-2"
        >
          <FormField
            control={CreateCategoryForm.control}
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
            control={CreateCategoryForm.control}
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
                    options={[
                      { value: "hidden", label: "Hidden" },
                      { value: "active", label: "Active" },
                    ]}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={CreateCategoryForm.control}
            name="featured"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Featured</FormLabel>
                <FormControl>
                  <SimpleSelect
                    searchBar={false}
                    value={field.value ?? "false"}
                    onChange={(v) => field.onChange(v)}
                    placeholder="Select is Featured"
                    options={[
                      { value: "true", label: "Featured" },
                      { value: "false", label: "Not Featured" },
                    ]}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={CreateCategoryForm.control}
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
              Object.keys(IsDirtyField).length === 0 || CreateCategoryPending
            }
            className="bg-primary-text mt-5 disabled:bg-muted disabled:text-muted-foreground"
          >
            {CreateCategoryPending ? (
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

export default CreateCategoryDialog;
