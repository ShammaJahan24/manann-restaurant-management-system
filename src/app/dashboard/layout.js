import DashboardLayout from "@/src/components/layout/DashboardLayout";
import AuthGuard from "@/src/components/auth/Authguard";

export default function DashboardGroupLayout({ children }) {
  return (
    <AuthGuard>
      <DashboardLayout>
        {children}
      </DashboardLayout>
    </AuthGuard>
  );
}