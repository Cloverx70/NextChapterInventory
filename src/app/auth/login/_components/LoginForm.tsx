"use client";

import Image from "next/image";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import LogoPng from "@/assets/NextChapter.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/hooks/use-auth";

export default function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await login.mutateAsync({ email: email.trim(), password });
      toast.success("Welcome back");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign in");
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-primary px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -left-24 top-28 size-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 right-0 size-96 rounded-full bg-accent-burgundy/45" />

        <div className="relative z-10">
          <div className="relative h-20 w-52">
            <Image src={LogoPng} alt="Next Chapter" fill priority className="object-contain object-left" />
          </div>
        </div>

        <div className="relative z-10 max-w-xl pb-10">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.26em] text-white/55">
            Staff Workspace
          </p>
          <h1 className="text-4xl font-semibold leading-tight xl:text-5xl">
            Manage every chapter of the business in one place.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">
            Inventory, orders, shipping, categories and deals stay connected to the same Next Chapter catalog.
          </p>
        </div>

        <p className="relative z-10 text-xs text-white/40">Authorized staff access only.</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="relative h-16 w-44">
              <Image src={LogoPng} alt="Next Chapter" fill priority className="object-contain object-left" />
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-white p-6 shadow-[0_20px_70px_rgba(80,40,30,0.08)] sm:p-8">
            <div>
              <p className="text-sm font-semibold text-primary">Next Chapter</p>
              <h2 className="mt-2 text-3xl font-semibold text-primary-text">Welcome back</h2>
              <p className="mt-2 text-sm leading-6 text-secondary-text">
                Sign in with your staff or administrator account.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={onSubmit}>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-primary-text">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="staff@nextchapter.com"
                    className="h-11 w-full border-border bg-section-bg pl-9 text-primary-text placeholder:text-secondary-text/60 focus-visible:ring-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-primary-text">Password</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full border-border bg-section-bg px-9 text-primary-text placeholder:text-secondary-text/60 focus-visible:ring-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-text transition hover:text-primary"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={login.isPending}
                className="h-11 w-full bg-primary text-white hover:bg-primary-hover"
              >
                {login.isPending ? "Signing in…" : "Sign in"}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl bg-soft-bg px-4 py-3 text-xs leading-5 text-secondary-text">
              Customer accounts are not required. Public visitors use the storefront; this sign-in is only for Next Chapter staff.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
