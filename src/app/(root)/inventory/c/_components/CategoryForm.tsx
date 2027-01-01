"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

/* ========================================================================== */
/* SCHEMA                                                                     */
/* ========================================================================== */

const schema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),

  status: z.enum(["active", "hidden"]),

  featured: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof schema>;

/* ========================================================================== */
/* DEFAULT VALUES                                                             */
/* ========================================================================== */

const DEFAULT_VALUES: CategoryFormValues = {
  name: "",
  status: "hidden",
  featured: false,
};

/* ========================================================================== */
/* COMPONENT                                                                  */
/* ========================================================================== */

export default function CategoryForm({
  title,
  description,
  initialValues,
  pending,
  onSubmit,
}: {
  title: string;
  description: string;
  initialValues?: CategoryFormValues;
  pending: boolean;
  onSubmit: (values: CategoryFormValues) => void;
}) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),

    defaultValues: initialValues ?? DEFAULT_VALUES,
  });

  /*
   * Primitive signature of the initial values.
   *
   * This prevents the form from resetting just because the parent
   * created a new initialValues object during a rerender.
   */
  const initialValuesKey = useMemo(() => {
    if (!initialValues) {
      return "create";
    }

    return [
      initialValues.name,
      initialValues.status,
      initialValues.featured ? "1" : "0",
    ].join("|");
  }, [initialValues?.name, initialValues?.status, initialValues?.featured]);

  /* ======================================================================== */
  /* SYNC INITIAL VALUES                                                      */
  /* ======================================================================== */

  useEffect(() => {
    if (!initialValues) {
      form.reset(DEFAULT_VALUES);
      return;
    }

    form.reset({
      name: initialValues.name,
      status: initialValues.status,
      featured: initialValues.featured,
    });
  }, [initialValuesKey, form]);

  /* ======================================================================== */
  /* RENDER                                                                   */
  /* ======================================================================== */

  return (
    <DialogContent className="border-border bg-white sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>

        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          {/* ================================================================ */}
          {/* NAME                                                             */}
          {/* ================================================================ */}

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>

                <FormControl>
                  <Input
                    {...field}
                    placeholder="e.g. Psychology"
                    disabled={pending}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {/* ============================================================== */}
            {/* VISIBILITY                                                     */}
            {/* ============================================================== */}

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibility</FormLabel>

                  <Select
                    value={field.value}
                    onValueChange={(value) => {
                      field.onChange(value as CategoryFormValues["status"]);
                    }}
                    disabled={pending}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select visibility" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="hidden">Hidden</SelectItem>

                      <SelectItem value="active">Active</SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            {/* ============================================================== */}
            {/* FEATURED                                                       */}
            {/* ============================================================== */}

            <FormField
              control={form.control}
              name="featured"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Featured</FormLabel>

                  <Select
                    value={field.value ? "featured" : "not-featured"}
                    onValueChange={(value) => {
                      field.onChange(value === "featured");
                    }}
                    disabled={pending}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Featured status" />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value="not-featured">Not featured</SelectItem>

                      <SelectItem value="featured">Featured</SelectItem>
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* ================================================================ */}
          {/* INFO                                                             */}
          {/* ================================================================ */}

          <div className="rounded-xl bg-soft-bg p-3 text-xs leading-5 text-secondary-text">
            Products are assigned from the Product form. Category creation no
            longer mutates product ownership from the inverse relation.
          </div>

          {/* ================================================================ */}
          {/* DEBUG STATE - TEMPORARY                                          */}
          {/* ================================================================ */}

          <div className="rounded-xl border border-border bg-custom-primary-bg p-3 text-xs">
            <div>
              Visibility: <strong>{form.watch("status")}</strong>
            </div>

            <div>
              Featured:{" "}
              <strong>{form.watch("featured") ? "true" : "false"}</strong>
            </div>
          </div>

          {/* ================================================================ */}
          {/* SAVE                                                             */}
          {/* ================================================================ */}

          <Button
            type="submit"
            disabled={pending || !form.formState.isDirty}
            className="
              w-full
              bg-primary
              text-white
              hover:bg-primary-hover
              disabled:pointer-events-none
              disabled:opacity-60
            "
          >
            {pending ? "Saving…" : "Save category"}
          </Button>
        </form>
      </Form>
    </DialogContent>
  );
}
