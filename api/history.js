import { listSnapshots, getSnapshot, json, guard } from "../lib/server.js";

// Histórico automático: GET /api/history lista os snapshots; GET /api/history?id=N devolve o estado daquele snapshot.
export default async function handler(req, res) {
  try {
    if (!guard(req, res)) return;
    if (req.method !== "GET") return json(res, 405, { error: "Método não permitido." });
    const id = new URL(req.url || "/", "http://x").searchParams.get("id");
    if (id !== null) {
      if (!/^\d+$/.test(id)) return json(res, 400, { error: "id inválido." });
      const snap = await getSnapshot(id);
      return snap ? json(res, 200, { id: snap.id, version: snap.version, savedAt: snap.saved_at, state: snap.payload }) : json(res, 404, { error: "Snapshot não encontrado." });
    }
    const rows = await listSnapshots();
    return json(res, 200, { snapshots: rows.map(r => ({ id: Number(r.id), version: r.version, savedAt: r.saved_at, chips: r.chips_count, moves: r.moves_count })) });
  } catch (error) {
    console.error("SIM Inventory history:", error);
    return json(res, 500, { error: "Falha ao acessar o banco de dados." });
  }
}
