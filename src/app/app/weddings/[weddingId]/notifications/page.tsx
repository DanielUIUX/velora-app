import { notFound, redirect } from "next/navigation";

import NotificationsCenterShell from "@/components/notifications/NotificationsCenterShell";
import type { NotificationItem } from "@/components/notifications/NotificationBell";
import { createClient } from "@/lib/supabase/server";

type NotificationsPageProps = {
  params: Promise<{ weddingId: string }>;
};

export default async function NotificationsPage({ params }: NotificationsPageProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) throw new Error(weddingError.message);
  if (!wedding) notFound();

  const [itemsResult, unreadResult] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, kind, title, body, href, wedding_id, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
  ]);

  if (itemsResult.error) throw new Error(itemsResult.error.message);
  if (unreadResult.error) throw new Error(unreadResult.error.message);

  return (
    <NotificationsCenterShell
      weddingId={weddingId}
      initialItems={(itemsResult.data || []) as NotificationItem[]}
      initialUnreadCount={unreadResult.count || 0}
    />
  );
}
