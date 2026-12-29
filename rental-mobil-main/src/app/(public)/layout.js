import PublicShell from "@/components/layout/PublicShell";
import { getPublicShellData } from "@/lib/server/publicData";
import { getAdmin } from "@/lib/server/auth";
import { canAccessDashboard } from "@/lib/domain/roles";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }) {
  const [initialData, admin] = await Promise.all([
    getPublicShellData(),
    getAdmin(),
  ]);
  const canAccessAdmin = canAccessDashboard(admin?.role);
  return (
    <PublicShell initialData={initialData} canAccessDashboard={canAccessAdmin}>
      {children}
    </PublicShell>
  );
}
