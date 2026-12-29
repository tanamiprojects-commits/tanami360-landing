import { redirect } from "next/navigation";

export default function VaultRedirectPage() {
  redirect("/tools/my-vault");
}