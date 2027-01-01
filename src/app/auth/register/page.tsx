import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-custom-primary-bg p-5">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShieldCheck className="size-6" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-primary-text">
          Staff accounts are managed by an administrator
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-secondary-text">
          Next Chapter does not offer public account registration. Customers can use the storefront without an account, while staff accounts are created securely from the admin dashboard.
        </p>
        <Button asChild className="mt-7 bg-primary text-white hover:bg-primary-hover">
          <Link href="/login">Back to login</Link>
        </Button>
      </div>
    </main>
  );
}
