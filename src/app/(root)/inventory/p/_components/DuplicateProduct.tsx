import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import React, { SetStateAction } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { ClipLoader } from "react-spinners";
import { DuplicateProduct } from "../action";
import toaster from "@/components/ui/toaster";

interface DuplicateProductProps {
  id: string;
  setDuplicateOpen: React.Dispatch<SetStateAction<boolean>>;
}

const DuplicateProductForm = ({
  id,
  setDuplicateOpen,
}: DuplicateProductProps) => {
  const client = useQueryClient();

  const { mutate: MutateDuplicateProduct, isPending: DuplicateProductPending } =
    useMutation({
      mutationKey: ["DUPLICATE-PRODUCT"],
      mutationFn: () => DuplicateProduct(id),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["PRODUCTS_INFINITE"] });
        setDuplicateOpen(false);
        toaster("Success", "Duplicated product successfully");
      },
      onError: (e) => {
        toaster("Error", e.message);
      },
    });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Duplicate Product</DialogTitle>
        <DialogDescription>
          Are you sure that you want to duplicate this product? Product is
          duplicated immediately after confirmation.
        </DialogDescription>
      </DialogHeader>
      <div className=" flex gap-2 items-center justify-end ">
        <Button variant={"destructive"}>Cancel</Button>
        <Button
          variant={"default"}
          disabled={DuplicateProductPending}
          onClick={() => MutateDuplicateProduct()}
        >
          {DuplicateProductPending ? <ClipLoader size={15} /> : "Duplicate"}
        </Button>
      </div>
    </DialogContent>
  );
};

export default DuplicateProductForm;
