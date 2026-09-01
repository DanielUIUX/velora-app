import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ weddingId: string }> };

type GallerySettings = {
  cover_asset_id?: string | null;
  cover_mode?: "manual" | "auto";
  highlight_asset_ids?: string[];
};

async function access(weddingId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 }) };
  const { data: wedding } = await supabase.from("weddings").select("id").eq("id", weddingId).maybeSingle();
  if (!wedding) return { error: NextResponse.json({ ok: false, error: "Nunta nu a fost găsită sau nu ai acces." }, { status: 404 }) };
  return { supabase, user };
}

async function ensure(supabase: any, weddingId: string) {
  let { data: gallery, error } = await supabase.from("galleries").select("*").eq("wedding_id", weddingId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!gallery) {
    const created = await supabase.from("galleries").insert({
      wedding_id: weddingId,
      is_public: false,
      allow_guest_uploads: true,
      moderation_enabled: true,
      show_in_invitation: true,
      allow_downloads: true,
      settings: { cover_asset_id: null, cover_mode: "auto", highlight_asset_ids: [] },
    }).select("*").single();
    if (created.error) throw new Error(created.error.message);
    gallery = created.data;
  }
  return gallery;
}

async function state(supabase: any, weddingId: string) {
  const gallery = await ensure(supabase, weddingId);
  const result = await supabase
    .from("gallery_items")
    .select("id,asset_id,status,source,favorite,caption,created_at,sort_order")
    .eq("gallery_id", gallery.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(500);
  if (result.error) throw new Error(result.error.message);

  const usage = await supabase.from("media_assets").select("size_bytes").eq("wedding_id", weddingId);
  if (usage.error) throw new Error(usage.error.message);
  const usedBytes = (usage.data ?? []).reduce((sum: number, row: any) => sum + Number(row.size_bytes ?? 0), 0);

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const views = await supabase
    .from("gallery_events")
    .select("id", { count: "exact", head: true })
    .eq("gallery_id", gallery.id)
    .eq("event_type", "open")
    .gte("created_at", since);
  if (views.error) throw new Error(views.error.message);

  return {
    gallery: { exists: true, ...gallery },
    items: result.data ?? [],
    meta: { usedBytes, views7d: Number(views.count ?? 0) },
  };
}

function cleanIds(value: unknown) {
  if (!Array.isArray(value)) return [] as string[];
  return [...new Set(value.map(String).filter(Boolean))].slice(0, 500);
}

async function updateSettings(supabase: any, gallery: any, patch: Partial<GallerySettings>) {
  const current = (gallery.settings && typeof gallery.settings === "object" ? gallery.settings : {}) as GallerySettings;
  const next = { ...current, ...patch };
  const update = await supabase.from("galleries").update({ settings: next }).eq("id", gallery.id);
  if (update.error) throw new Error(update.error.message);
}

export async function GET(_request: Request, { params }: Ctx) {
  const { weddingId } = await params;
  const a = await access(weddingId);
  if ("error" in a) return a.error;
  try {
    return NextResponse.json({ ok: true, ...(await state(a.supabase, weddingId)) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Galeria nu a putut fi încărcată." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: Ctx) {
  const { weddingId } = await params;
  const a = await access(weddingId);
  if ("error" in a) return a.error;

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cerere invalidă." }, { status: 400 });
  }

  try {
    const gallery = await ensure(a.supabase, weddingId);
    const ids = cleanIds(body.itemIds?.length ? body.itemIds : body.itemId ? [body.itemId] : []);

    if (body.action === "publish") {
      const update = await a.supabase.from("galleries").update({ is_public: Boolean(body.value) }).eq("id", gallery.id);
      if (update.error) throw new Error(update.error.message);
    } else if (body.action === "setting") {
      const allowed = ["allow_guest_uploads", "moderation_enabled", "show_in_invitation", "allow_downloads"];
      if (!allowed.includes(String(body.key))) return NextResponse.json({ ok: false, error: "Setare invalidă." }, { status: 400 });
      const update = await a.supabase.from("galleries").update({ [String(body.key)]: Boolean(body.value) }).eq("id", gallery.id);
      if (update.error) throw new Error(update.error.message);
    } else if (body.action === "status") {
      if (!ids.length || !["published", "rejected"].includes(String(body.status))) return NextResponse.json({ ok: false, error: "Status invalid." }, { status: 400 });
      let affectedAssetIds: string[] = [];
      if (body.status === "rejected") {
        const affected = await a.supabase.from("gallery_items").select("asset_id").eq("gallery_id", gallery.id).in("id", ids);
        if (affected.error) throw new Error(affected.error.message);
        affectedAssetIds = (affected.data ?? []).map((row: any) => String(row.asset_id));
      }
      const update = await a.supabase.from("gallery_items").update({
        status: String(body.status),
        published_at: body.status === "published" ? new Date().toISOString() : null,
      }).eq("gallery_id", gallery.id).in("id", ids);
      if (update.error) throw new Error(update.error.message);
      if (body.status === "rejected" && affectedAssetIds.length) {
        const current = (gallery.settings ?? {}) as GallerySettings;
        const hiddenAssets = new Set(affectedAssetIds);
        const coverHidden = Boolean(current.cover_asset_id && hiddenAssets.has(current.cover_asset_id));
        await updateSettings(a.supabase, gallery, {
          cover_asset_id: coverHidden ? null : current.cover_asset_id ?? null,
          cover_mode: coverHidden ? "auto" : current.cover_mode ?? (current.cover_asset_id ? "manual" : "auto"),
          highlight_asset_ids: (current.highlight_asset_ids ?? []).filter((id) => !hiddenAssets.has(id)),
        });
      }
    } else if (body.action === "favorite") {
      if (!ids.length) return NextResponse.json({ ok: false, error: "Nu ai selectat fotografii." }, { status: 400 });
      const update = await a.supabase.from("gallery_items").update({ favorite: Boolean(body.favorite) }).eq("gallery_id", gallery.id).in("id", ids);
      if (update.error) throw new Error(update.error.message);
    } else if (body.action === "cover") {
      const assetId = body.assetId ? String(body.assetId) : null;
      if (assetId) {
        const check = await a.supabase.from("gallery_items").select("id").eq("gallery_id", gallery.id).eq("asset_id", assetId).eq("status", "published").maybeSingle();
        if (!check.data) return NextResponse.json({ ok: false, error: "Fotografia de copertă trebuie să fie publicată." }, { status: 400 });
      }
      await updateSettings(a.supabase, gallery, { cover_asset_id: assetId, cover_mode: assetId ? "manual" : "auto" });
    } else if (body.action === "highlights") {
      const assetIds = cleanIds(body.assetIds).slice(0, 6);
      if (assetIds.length) {
        const check = await a.supabase.from("gallery_items").select("asset_id").eq("gallery_id", gallery.id).eq("status", "published").in("asset_id", assetIds);
        if (check.error) throw new Error(check.error.message);
        const valid = new Set((check.data ?? []).map((x: any) => String(x.asset_id)));
        if (assetIds.some((id) => !valid.has(id))) return NextResponse.json({ ok: false, error: "Highlights pot conține doar fotografii publicate." }, { status: 400 });
      }
      await updateSettings(a.supabase, gallery, { highlight_asset_ids: assetIds });
    } else if (body.action === "reorder") {
      const orderedIds = cleanIds(body.itemIds);
      if (!orderedIds.length) return NextResponse.json({ ok: false, error: "Ordinea este goală." }, { status: 400 });
      const currentRows = await a.supabase.from("gallery_items").select("id,sort_order").eq("gallery_id", gallery.id).in("id", orderedIds);
      if (currentRows.error) throw new Error(currentRows.error.message);
      const currentOrder = new Map((currentRows.data ?? []).map((row: any) => [String(row.id), Number(row.sort_order ?? 0)] as const));
      if (currentOrder.size !== orderedIds.length) return NextResponse.json({ ok: false, error: "Ordinea conține fotografii invalide." }, { status: 400 });
      const changed = orderedIds.map((id, index) => ({ id, next: index, previous: currentOrder.get(id) ?? index })).filter((row) => row.next !== row.previous);
      const completed: typeof changed = [];
      try {
        for (let start = 0; start < changed.length; start += 20) {
          const chunk = changed.slice(start, start + 20);
          const results = await Promise.all(chunk.map((row) => a.supabase.from("gallery_items").update({ sort_order: row.next }).eq("gallery_id", gallery.id).eq("id", row.id)));
          const failedAt = results.findIndex((result: any) => result.error);
          const failedError = failedAt >= 0 ? results[failedAt]?.error : null;
          if (failedAt >= 0 && failedError) {
            completed.push(...chunk.slice(0, failedAt));
            throw new Error(failedError.message);
          }
          completed.push(...chunk);
        }
      } catch (error) {
        await Promise.all(completed.map((row) => a.supabase.from("gallery_items").update({ sort_order: row.previous }).eq("gallery_id", gallery.id).eq("id", row.id)));
        throw error;
      }
    } else if (body.action === "delete") {
      if (!ids.length) return NextResponse.json({ ok: false, error: "Nu ai selectat fotografii." }, { status: 400 });
      const query = await a.supabase.from("gallery_items").select("id,asset_id,media_assets(storage_bucket,storage_path)").eq("gallery_id", gallery.id).in("id", ids);
      if (query.error) throw new Error(query.error.message);
      const rows = query.data ?? [];
      for (const row of rows as any[]) {
        await a.supabase.from("gallery_items").delete().eq("id", row.id);
        const asset = Array.isArray(row.media_assets) ? row.media_assets[0] : row.media_assets;
        if (asset?.storage_bucket && asset?.storage_path) await a.supabase.storage.from(asset.storage_bucket).remove([asset.storage_path]);
        await a.supabase.from("media_assets").delete().eq("id", row.asset_id);
      }
      const current = (gallery.settings ?? {}) as GallerySettings;
      const removedAssets = new Set(rows.map((x: any) => String(x.asset_id)));
      await updateSettings(a.supabase, gallery, {
        cover_asset_id: current.cover_asset_id && removedAssets.has(current.cover_asset_id) ? null : current.cover_asset_id ?? null,
        cover_mode: current.cover_asset_id && removedAssets.has(current.cover_asset_id) ? "auto" : current.cover_mode ?? (current.cover_asset_id ? "manual" : "auto"),
        highlight_asset_ids: (current.highlight_asset_ids ?? []).filter((id) => !removedAssets.has(id)),
      });
    } else if (body.action !== "refresh") {
      return NextResponse.json({ ok: false, error: "Acțiune necunoscută." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, ...(await state(a.supabase, weddingId)) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Galeria nu a putut fi actualizată." }, { status: 500 });
  }
}
