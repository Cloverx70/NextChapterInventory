"use client";

import { FormEvent, useState } from "react";
import { Plus, UserPlus } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateUser } from "@/hooks/use-users";
import type { UserRole } from "@/types/auth";

export default function CreateUserDialog() {
  const createUser = useCreateUser();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    password: "",
    role: "staff" as UserRole,
  });

  function reset() {
    setForm({ firstname: "", lastname: "", username: "", email: "", password: "", role: "staff" });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await createUser.mutateAsync(form);
      toast.success("Staff account created");
      setOpen(false);
      reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create user");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button className="w-full bg-primary text-white hover:bg-primary-hover sm:w-auto">
          <Plus className="size-4" />
          Add Staff
        </Button>
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-white sm:max-w-xl">
        <DialogHeader>
          <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserPlus className="size-5" />
          </div>
          <DialogTitle className="text-primary-text">Create staff account</DialogTitle>
          <DialogDescription>
            Create an internal Next Chapter account. Customers do not need accounts.
          </DialogDescription>
        </DialogHeader>

        <form className="mt-2 grid gap-4 sm:grid-cols-2" onSubmit={submit}>
          <Field label="First name" value={form.firstname} onChange={(value) => setForm((c) => ({ ...c, firstname: value }))} />
          <Field label="Last name" value={form.lastname} onChange={(value) => setForm((c) => ({ ...c, lastname: value }))} />
          <Field label="Username" value={form.username} onChange={(value) => setForm((c) => ({ ...c, username: value }))} />
          <Field label="Email" type="email" value={form.email} onChange={(value) => setForm((c) => ({ ...c, email: value }))} />
          <Field label="Temporary password" type="password" value={form.password} onChange={(value) => setForm((c) => ({ ...c, password: value }))} />

          <div className="space-y-2">
            <label className="text-sm font-medium text-primary-text">Role</label>
            <Select value={form.role} onValueChange={(value) => setForm((c) => ({ ...c, role: value as UserRole }))}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={createUser.isPending} className="bg-primary text-white hover:bg-primary-hover">
              {createUser.isPending ? "Creating…" : "Create account"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-primary-text">{label}</label>
      <Input
        type={type}
        required
        minLength={type === "password" ? 8 : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full"
      />
    </div>
  );
}
