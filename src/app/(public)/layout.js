import PublicShell from "@/components/layout/PublicShell";
import { getPublicShellData } from "@/lib/server/publicData";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }) {
  const initialData = await getPublicShellData();
  return <PublicShell initialData={initialData}>{children}</PublicShell>;
}
