"use client";

import { ArrowLeft, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteDeal, getDeal, updateDeal } from "../action";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import DealForm from "../_components/DealForm";
import toaster from "@/components/ui/toaster";
import { useState } from "react";

export default function DealDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const client = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const dealQuery = useQuery({
    queryKey: ["DEAL", id],
    queryFn: () => getDeal(id),
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (input: Parameters<typeof updateDeal>[1]) =>
      updateDeal(id, input),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["DEAL", id] }),
        client.invalidateQueries({ queryKey: ["DEALS_INFINITE"] }),
      ]);
      toaster("Success", "Deal updated successfully");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteDeal(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["DEALS_INFINITE"] });
      toaster("Success", "Deal deleted successfully");
      router.push("/inventory/d");
    },
    onError: (error: Error) => toaster("Error", error.message),
  });

  if (dealQuery.isLoading)
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm text-secondary-text">
        Loading deal…
      </div>
    );
  if (!dealQuery.data)
    return (
      <div className="flex min-h-[320px] items-center justify-center text-sm text-danger">
        Deal not found.
      </div>
    );

  return (
    <section className="mx-auto w-full max-w-5xl space-y-4 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push("/inventory/d")}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h2 className="text-xl font-semibold sm:text-2xl">Edit Deal</h2>
            <p className="text-sm text-secondary-text">
              {dealQuery.data.summary}
            </p>
          </div>
        </div>
        <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </div>

      <DealForm
        deal={dealQuery.data}
        pending={updateMutation.isPending}
        onSubmit={(input) => updateMutation.mutate(input)}
        submitLabel="Save deal"
      />

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Deal</DialogTitle>
            <DialogDescription>
              This permanently removes the promotion rule. Historical orders are
              not changed.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete deal"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
