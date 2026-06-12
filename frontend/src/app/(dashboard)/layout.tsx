import Sidebar from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />
      <div className="flex-1 md:ml-64 flex flex-col min-w-0">
        <main className="flex-1 py-8 px-4 sm:px-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
