import { getState, putState, getBaseline, json, guard, authRequired } from "../lib/server.js";
import { validateState, shrinkProblem } from "../lib/validate.js";

const MAX_BYTES = 4_000_000;

export default async function handler(req, res) {
  try {
    if (!(await guard(req, res))) return;
    if (req.method === "GET") {
      const cur = await getState();
      res.setHeader("ETag", '"' + cur.version + '"');
      return json(res, 200, { state: cur.state, version: cur.version, authRequired: authRequired() });
    }
    if (req.method === "PUT") {
      const header = String(req.headers["if-match"] || "").replace(/^W\//, "").replace(/"/g, "").trim();
      if (!/^\d+$/.test(header)) {
        return json(res, 428, { error: "Versão ausente (If-Match). Atualize a página e tente de novo.", code: "version_required" });
      }
      const expected = Number(header);
      const state = req.body;
      if (state && typeof state === "object" && JSON.stringify(state).length > MAX_BYTES) {
        return json(res, 413, { error: "Dados do inventário muito grandes.", code: "too_large" });
      }
      const errors = validateState(state);
      if (errors.length) return json(res, 422, { error: "Dados do inventário inválidos: " + errors.slice(0, 3).join(" "), code: "invalid", details: errors });
      const cur = await getState();
      if (cur.version !== expected) {
        return json(res, 409, { error: "Os dados foram alterados por outra pessoa ou aba. Sua alteração não foi salva.", code: "conflict", version: cur.version });
      }
      // ?allowShrink=1 só vale com login ligado E sessão válida (o guard acima já barrou quem não tem sessão).
      // Sem REQUIRE_AUTH o parâmetro é ignorado e vale a regra normal.
      const wantShrink = new URL(req.url || "/", "http://x").searchParams.get("allowShrink") === "1";
      const allowShrink = wantShrink && authRequired();
      const baseline = await getBaseline();
      const curChips = (cur.state && Array.isArray(cur.state.chips)) ? cur.state.chips.length : 0;
      const curMoves = (cur.state && Array.isArray(cur.state.moves)) ? cur.state.moves.length : 0;
      const shrink = shrinkProblem({ chips: Math.max(curChips, baseline.chips), moves: Math.max(curMoves, baseline.moves), current: curChips }, state);
      if (shrink && (shrink.empty || !allowShrink)) {
        const hint = wantShrink && !allowShrink ? " Importar backup que reduz a base exige o login ligado (REQUIRE_AUTH=1)." : "";
        return json(res, 422, { error: shrink.message + hint, code: shrink.empty ? "empty_state" : (wantShrink && !allowShrink ? "shrink_requires_auth" : "shrink"), version: cur.version });
      }
      const result = await putState(state, expected, { reset: !!(shrink && allowShrink) });
      if (!result.ok) return json(res, 409, { error: "Os dados foram alterados por outra pessoa ou aba. Sua alteração não foi salva.", code: "conflict", version: result.version });
      res.setHeader("ETag", '"' + result.version + '"');
      return json(res, 200, { ok: true, version: result.version, savedAt: new Date().toISOString() });
    }
    return json(res, 405, { error: "Método não permitido." });
  } catch (error) {
    console.error("SIM Inventory API:", error);
    return json(res, 500, { error: "Falha ao acessar o banco de dados." });
  }
}
