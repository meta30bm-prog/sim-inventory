import { listSnapshots, getSnapshot, getState, putState, json, guard, authRequired } from "../lib/server.js";
import { validateState } from "../lib/validate.js";

// Histórico automático.
//   GET  /api/history          lista os snapshots
//   GET  /api/history?id=N     devolve o estado daquele snapshot
//   POST /api/history {id}     restaura o snapshot N (cria snapshot do estado atual antes). SÓ com REQUIRE_AUTH=1 e sessão válida.
// ATENÇÃO: com REQUIRE_AUTH desligado, listar/ler snapshots é público (como o resto da API). Ligue o login para proteger.
export default async function handler(req, res) {
  try {
    if (!(await guard(req, res))) return;
    if (req.method === "POST") {
      if (!authRequired()) return json(res, 403, { error: "Restaurar versão exige o login ligado (REQUIRE_AUTH=1).", code: "restore_requires_auth" });
      const id = String(req.body && req.body.id !== undefined ? req.body.id : "");
      if (!/^\d+$/.test(id)) return json(res, 400, { error: "id inválido." });
      const snap = await getSnapshot(id);
      if (!snap) return json(res, 404, { error: "Snapshot não encontrado." });
      const errors = validateState(snap.payload);
      if (errors.length) return json(res, 422, { error: "Snapshot inválido: " + errors.slice(0, 2).join(" "), code: "invalid" });
      const cur = await getState();
      const result = await putState(snap.payload, cur.version, { reset: true });
      if (!result.ok) return json(res, 409, { error: "Os dados mudaram durante a restauração. Tente de novo.", code: "conflict" });
      return json(res, 200, { ok: true, version: result.version, restored: Number(snap.id) });
    }
    if (req.method !== "GET") return json(res, 405, { error: "Método não permitido." });
    const id = new URL(req.url || "/", "http://x").searchParams.get("id");
    if (id !== null) {
      if (!/^\d+$/.test(id)) return json(res, 400, { error: "id inválido." });
      const snap = await getSnapshot(id);
      return snap ? json(res, 200, { id: snap.id, version: snap.version, savedAt: snap.saved_at, state: snap.payload }) : json(res, 404, { error: "Snapshot não encontrado." });
    }
    const rows = await listSnapshots();
    return json(res, 200, { snapshots: rows.map(r => ({ id: Number(r.id), version: r.version, savedAt: r.saved_at, chips: r.chips_count, moves: r.moves_count })), authRequired: authRequired() });
  } catch (error) {
    console.error("SIM Inventory history:", error);
    return json(res, 500, { error: "Falha ao acessar o banco de dados." });
  }
}
