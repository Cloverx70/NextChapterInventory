import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { ClipLoader } from "react-spinners";
import { DeleteCategory } from "../action";
import { SetStateAction } from "react";
import toaster from "@/components/ui/toaster";

interface DeleteCategoryProps {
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
const DeleteCategoryForm = ({
  id,
  setdialoguestate,
  dialoguestate,
}: DeleteCategoryProps) => {
  const client = useQueryClient();

  const { mutate: MutateDeleteCategory, isPending: DeleteCategoryPending } =
    useMutation({
      mutationKey: ["DELETE-CATEGORY"],
      mutationFn: () => DeleteCategory(id),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: ["CATEGORIES_INFINITE"] });
        setdialoguestate({ ...dialoguestate, delete: false });
        toaster("Success", "Deleted Category successfully");
      },
      onError: (e) => {
        toaster("Error", e.message);
      },
    });

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Delete Category</DialogTitle>
        <DialogDescription>
          Are you sure that you want to delete this Category? Category will be
          deleted immediately after confirmation.
        </DialogDescription>
      </DialogHeader>
      <div className=" flex gap-2 items-center justify-end ">
        <Button variant={"default"}>Cancel</Button>
        <Button
          variant={"destructive"}
          disabled={DeleteCategoryPending}
          onClick={() => MutateDeleteCategory()}
        >
          {DeleteCategoryPending ? <ClipLoader size={15} /> : "Delete"}
        </Button>
      </div>
    </DialogContent>
  );
};

export default DeleteCategoryForm;
