import DemoNotice from "@/components/admin/demo-notice";
import PageBanner from "@/components/shared/page-banner";
import { requireAdminViewer } from "@/lib/auth/get-session";
import { canEditAdmin } from "@/lib/auth/roles";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdminViewer();

  return (
    <>
      <PageBanner title="Admin" />
      <div className="content-container py-16">
        {!canEditAdmin(user.role) && <DemoNotice />}
        {children}
      </div>
    </>
  );
}
