import { Header, Sidebar } from "@/components/layout";
import { AuthGuard } from "@/components/layout/auth-guard";
import { PageTransition } from "@/components/layout/page-transition";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="bg-background relative flex h-screen overflow-hidden">
        {/* Background Blobs (Zen Aesthetic) */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-brand/5 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
        
        <Sidebar />
        
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="relative flex flex-1 flex-col overflow-auto p-4 sm:p-8">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
