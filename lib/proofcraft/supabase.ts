import { createClient } from "@/lib/supabase/client";
export const supabase = createClient();
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "admin@tanami360.com";