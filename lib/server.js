import { neon } from "@neondatabase/serverless";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

const COOKIE = "sim_inventory_session";
const DAY = 60 * 60 * 24;
const KEEP = () => Math.max(5, Number(process.env.SNAPSHOT_KEEP) || 50);

let testClient = null;
export function setSqlClientForTests(client) { testClient = client; schemaReady = null; }
function sqlClient() {
  if (testClient) return testClient;
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada");
  return neon(process.env.DATABASE_URL);
}

// ---- autenticação (opcional, ligada por REQUIRE_AUTH=1) ----
export function authRequired() { return /^(1|true|yes|on)$/i.test(String(process.env.REQUIRE_AUTH || "")); }
export function authConfigured() { return !!(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET); }
function sign(value) {
  return createHmac("sha256", process.env.SESSION_SECRET || "").update(value).digest("hex");
}
function cookieValue(req) {
  const raw = req.headers.cookie || "";
  const part = raw.split(";").map(x => x.trim()).find(x => x.startsWith(COOKIE + "="));
  return part ? decodeURIComponent(part.slice(COOKIE.length + 1)) : "";
}
export function authenticated(req) {
  if (!process.env.SESSION_SECRET) return false;
  const token = cookieValue(req);
  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = sign(expires);
  try { return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)); } catch { return false; }
}
export function passwordMatches(given) {
  const a = createHash("sha256").update(String(given)).digest();
  const b = createHash("sha256").update(String(process.env.ADMIN_PASSWORD || "")).digest();
  return timingSafeEqual(a, b);
}
// Devolve true se a requisição pode seguir; senão já responde (401/503).
export function guard(req, res) {
  if (!authRequired()) return true;
  if (!authConfigured()) {
    json(res, 503, { error: "REQUIRE_AUTH está ligado, mas faltam ADMIN_PASSWORD e SESSION_SECRET nas variáveis do Vercel.", code: "auth_not_configured", authRequired: true });
    return false;
  }
  if (!authenticated(req)) {
    json(res, 401, { error: "Sessão necessária. Entre com a senha.", code: "unauthorized", authRequired: true });
    return false;
  }
  return true;
}
export function setSession(res) {
  const expires = String(Math.floor(Date.now() / 1000) + DAY);
  const token = expires + "." + sign(expires);
  res.setHeader("Set-Cookie", `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${DAY}`);
}
export function clearSession(res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
}
export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}

// ---- banco ----
let schemaReady = null;
export function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS sim_inventory_state (
        id SMALLINT PRIMARY KEY CHECK (id = 1),
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`ALTER TABLE sim_inventory_state ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 1`;
      await sql`CREATE TABLE IF NOT EXISTS sim_inventory_snapshots (
        id BIGSERIAL PRIMARY KEY,
        version INTEGER NOT NULL,
        saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        chips_count INTEGER NOT NULL DEFAULT 0,
        moves_count INTEGER NOT NULL DEFAULT 0,
        payload JSONB NOT NULL
      )`;
    })().catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
export async function getState() {
  const sql = sqlClient();
  await ensureSchema(sql);
  const rows = await sql`SELECT payload, version, updated_at FROM sim_inventory_state WHERE id = 1`;
  return rows.length ? { state: rows[0].payload, version: Number(rows[0].version), updatedAt: rows[0].updated_at } : { state: null, version: 0, updatedAt: null };
}
// Gravação otimista: só grava se a versão ainda for a esperada; guarda a versão substituída num snapshot.
// Devolve { ok:true, version } ou { ok:false, conflict:true, version }.
export async function putState(payload, expectedVersion) {
  const sql = sqlClient();
  await ensureSchema(sql);
  const body = JSON.stringify(payload);
  if (expectedVersion === 0) {
    const ins = await sql`INSERT INTO sim_inventory_state (id, payload, version, updated_at) VALUES (1, ${body}::jsonb, 1, NOW())
      ON CONFLICT (id) DO NOTHING RETURNING version`;
    if (ins.length) return { ok: true, version: Number(ins[0].version) };
    const cur = await sql`SELECT version FROM sim_inventory_state WHERE id = 1`;
    return { ok: false, conflict: true, version: Number(cur[0]?.version || 0) };
  }
  const rows = await sql`WITH old AS (
      SELECT version, payload FROM sim_inventory_state WHERE id = 1 AND version = ${expectedVersion}
    ), snap AS (
      INSERT INTO sim_inventory_snapshots (version, payload, chips_count, moves_count)
      SELECT version, payload,
        CASE WHEN jsonb_typeof(payload->'chips') = 'array' THEN jsonb_array_length(payload->'chips') ELSE 0 END,
        CASE WHEN jsonb_typeof(payload->'moves') = 'array' THEN jsonb_array_length(payload->'moves') ELSE 0 END
      FROM old RETURNING id
    ), upd AS (
      UPDATE sim_inventory_state SET payload = ${body}::jsonb, version = version + 1, updated_at = NOW()
      WHERE id = 1 AND version = ${expectedVersion} RETURNING version
    ) SELECT version FROM upd`;
  if (!rows.length) {
    const cur = await sql`SELECT version FROM sim_inventory_state WHERE id = 1`;
    return { ok: false, conflict: true, version: Number(cur[0]?.version || 0) };
  }
  try {
    await sql`DELETE FROM sim_inventory_snapshots WHERE id NOT IN (SELECT id FROM sim_inventory_snapshots ORDER BY id DESC LIMIT ${KEEP()})`;
  } catch (e) { console.error("SIM Inventory: falha ao podar snapshots", e); }
  return { ok: true, version: Number(rows[0].version) };
}
export async function listSnapshots() {
  const sql = sqlClient();
  await ensureSchema(sql);
  return sql`SELECT id, version, saved_at, chips_count, moves_count FROM sim_inventory_snapshots ORDER BY id DESC`;
}
export async function getSnapshot(id) {
  const sql = sqlClient();
  await ensureSchema(sql);
  const rows = await sql`SELECT id, version, saved_at, payload FROM sim_inventory_snapshots WHERE id = ${id}`;
  return rows[0] || null;
}
