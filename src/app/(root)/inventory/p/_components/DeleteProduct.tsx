import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { ClipLoader } from "react-spinners";
import { DeleteProduct } from "../action";
import { SetStateAction } from "react";
import toaster from "@/components/ui/toaster";

interface DeleteProductProps {
  id: string;
  setDeleteOpen: React.Dispatch<SetStateAction<boolean>>;
}
const DeleteProductForm = ({ id, setDeleteOpen }: DeleteProductProps) => {
  const client = useQueryClient();

  const { mutate: MutateDeleteProduct, isPending: DeleteProductPending } =
    useMutation({
      mutationKey: ["DELETE-PRODUCT"],
      mutationFn: () => DeleteProduct(id),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["PRODUCTS_INFINITE"] });
        setDeleteOpen(false);
        toaster("Success", "Deleted product successfully");
      },
      onError: (e) => {
        toaster("Error", e.message);
      },
    });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete Product</DialogTitle>
        <DialogDescription>
          Are you sure that you want to delete this product? Product will be
          deleted immediately after confirmation.
        </DialogDescription>
      </DialogHeader>
      <div className=" flex gap-2 items-center justify-end ">
        <Button variant={"default"}>Cancel</Button>
        <Button
          variant={"destructive"}
          disabled={DeleteProductPending}
          onClick={() => MutateDeleteProduct()}
        >
          {DeleteProductPending ? <ClipLoader size={15} /> : "Delete"}
        </Button>
      </div>
    </DialogContent>
  );
};

export default DeleteProductForm;
