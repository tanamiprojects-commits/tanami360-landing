import type { Metadata } from "next";
import AdminBackOffice from "@/components/tanami/AdminBackOffice";
import AdminPinGate from "@/components/tanami/AdminPinGate";

export const metadata: Metadata = {
  title: "משרד אחורי מאובטח | Tanami360 OS",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <AdminPinGate>
      <AdminBackOffice />
    </AdminPinGate>
  );
}