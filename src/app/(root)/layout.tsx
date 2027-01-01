import AuthGate from "@/components/AuthGate";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthGate>
      <div className="flex min-h-screen w-full bg-section-bg text-primary-text">
        <Sidebar />
        <main className="min-w-0 flex-1 pt-16 md:pt-0">{children}</main>
      </div>
    </AuthGate>
  );
}
