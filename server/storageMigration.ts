import type { Express, Request } from "express";
import { hasIndependentStorage, hasStoredObject, normalizeStorageKey, putStoredObject } from "./independentStorage";
import { ENV } from "./_core/env";
import { SEO_ORIGIN } from "../shared/seo";
import { getDb } from "./db";

type State = { running: boolean; total: number; copied: number; skipped: number; failed: string[]; startedAt?: string; finishedAt?: string };
let state: State = { running: false, total: 0, copied: 0, skipped: 0, failed: [] };
async function collectDatabaseKeys(): Promise<string[]> {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  const client = (db as any).$client.promise();
  const [columns] = await client.execute("SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND DATA_TYPE IN ('varchar','text','mediumtext','longtext','json')");
  const keys = new Set<string>();
  for (const column of columns) {
    const table = String(column.TABLE_NAME), name = String(column.COLUMN_NAME);
    if (!/^[a-zA-Z0-9_]+$/.test(table) || !/^[a-zA-Z0-9_]+$/.test(name) || !/(url|img|image|audio|storage|content|data|pdfkey)/i.test(name)) continue;
    const [rows] = await client.query(`SELECT \`${name}\` AS value FROM \`${table}\` WHERE \`${name}\` IS NOT NULL`);
    for (const row of rows) {
      const value = typeof row.value === "string" ? row.value : JSON.stringify(row.value);
      if (!value) continue;
      if (/^(storageKey|imageStorageKey|pdfKey)$/i.test(name)) { try { keys.add(normalizeStorageKey(value)); } catch {} }
      for (const match of value.matchAll(/\/manus-storage\/([^\s"'<>?#\\)]+)/g)) { try { keys.add(normalizeStorageKey(decodeURIComponent(match[1]))); } catch {} }
    }
  }
  return Array.from(keys);
}
async function migrate(keys: string[]) {
  try {
    for (const key of keys) {
      try {
        if (await hasStoredObject(key)) { state.skipped++; continue; }
        const endpoint = new URL("v1/storage/presign/get", ENV.forgeApiUrl.replace(/\/+$/, "") + "/");
        endpoint.searchParams.set("path", key);
        const signed = await fetch(endpoint, { headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }, signal: AbortSignal.timeout(30000) });
        if (!signed.ok) throw new Error("Source is unavailable");
        const { url } = await signed.json() as { url: string };
        if (new URL(url).protocol !== "https:") throw new Error("Invalid source URL");
        const source = await fetch(url, { signal: AbortSignal.timeout(120000) });
        if (!source.ok || Number(source.headers.get("content-length") || 0) > 150 * 1024 * 1024) { await source.body?.cancel(); throw new Error("Source is unavailable or too large"); }
        const reader = source.body!.getReader(); const chunks: Uint8Array[] = []; let bytes = 0;
        while (true) { const part = await reader.read(); if (part.done) break; bytes += part.value.length;
          if (bytes > 150 * 1024 * 1024) { await reader.cancel(); throw new Error("File too large"); } chunks.push(part.value); }
        await putStoredObject(key, Buffer.concat(chunks), source.headers.get("content-type") || "application/octet-stream");
        if (!await hasStoredObject(key)) throw new Error("Destination verification failed");
        state.copied++;
      } catch { state.failed.push(key); }
    }
  } finally { state.running = false; state.finishedAt = new Date().toISOString(); }
}
export function registerStorageMigration(app: Express, authenticate: (req: Request) => Promise<unknown>) {
  app.get("/admin/storage-transfer", async (req, res) => {
    if (!await authenticate(req)) return res.redirect(302, "/admin");
    res.set("Cache-Control", "no-store").type("html").send(`<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><title>העברת מדיה לאחסון העצמאי</title><main style="max-width:850px;margin:40px auto;font:18px Arial"><h1>העברת מדיה לאחסון העצמאי</h1><p>העתקה בלבד. הקבצים המקוריים נשמרים. אין להכניס סיסמאות או מפתחות.</p><textarea id="keys" rows="12" style="width:100%;direction:ltr" placeholder='["file.jpg"]'></textarea><button id="start">התחלת העתקה</button><pre id="status" style="white-space:pre-wrap;direction:ltr"></pre><a href="/admin">חזרה לניהול</a></main><script>const output=document.getElementById('status');async function refresh(){const r=await fetch('/api/admin/storage-transfer',{credentials:'same-origin'});output.textContent=JSON.stringify(await r.json(),null,2)}document.getElementById('start').onclick=async()=>{try{const keys=JSON.parse(document.getElementById('keys').value);const r=await fetch('/api/admin/storage-transfer',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({keys})});output.textContent=JSON.stringify(await r.json(),null,2)}catch(e){output.textContent='נא להזין רשימת קבצים תקינה'}};refresh();setInterval(refresh,3000)</script></html>`);
  });
  app.get("/api/admin/storage-transfer", async (req, res) => {
    if (!await authenticate(req)) return res.status(401).json({ error: "Unauthorized" });
    res.set("Cache-Control", "no-store").json({ configured: hasIndependentStorage(), ...state });
  });
  app.post("/api/admin/storage-transfer", async (req, res) => {
    if (!await authenticate(req)) return res.status(401).json({ error: "Unauthorized" });
    if (![SEO_ORIGIN, "https://nativ-lamishpacha.com"].includes(req.headers.origin || "")) return res.status(403).json({ error: "Invalid origin" });
    if (!hasIndependentStorage() || !ENV.forgeApiUrl || !ENV.forgeApiKey) return res.status(503).json({ error: "Migration storage is not configured" });
    if (state.running) return res.status(409).json({ error: "Migration is already running" });
    const input = req.body?.keys;
    if (!Array.isArray(input) || !input.length || input.length > 2000 || input.some(k => typeof k !== "string")) return res.status(400).json({ error: "Invalid key list" });
    let keys: string[]; try { keys = Array.from(new Set(input.map(normalizeStorageKey).concat(await collectDatabaseKeys()))); } catch { return res.status(400).json({ error: "Cannot validate key list or inspect database" }); }
    state = { running: true, total: keys.length, copied: 0, skipped: 0, failed: [], startedAt: new Date().toISOString() };
    void migrate(keys).catch(() => { state.running = false; });
    res.status(202).json(state);
  });
}
