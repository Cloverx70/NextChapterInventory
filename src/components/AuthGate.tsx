"use client";

import { LoaderCircle } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-auth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useCurrentUser();

  useEffect(() => {
    if (user.isError) router.replace("/auth/login");
  }, [router, user.isError]);

  if (user.isPending) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-custom-primary-bg">
        <div className="flex flex-col items-center gap-3 text-primary">
          <LoaderCircle className="size-7 animate-spin" />
          <p className="text-sm font-medium">Loading Next Chapter…</p>
        </div>
      </div>
    );
  }

  if (user.isError || !user.data) return null;

  return children;
}
