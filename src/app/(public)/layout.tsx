import StorefrontShell from '@/components/storefront/StorefrontShell';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
