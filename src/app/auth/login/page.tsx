import type { Metadata } from "next";
import LoginForm from "./_components/LoginForm";

export const metadata: Metadata = { title: "Staff Login" };

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-custom-primary-bg">
      <LoginForm />
    </main>
  );
}
