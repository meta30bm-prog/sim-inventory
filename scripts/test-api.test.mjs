import test from "node:test";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import stateHandler from "../api/state.js";
import historyHandler from "../api/history.js";
import { setSqlClientForTests } from "../lib/server.js";
import { validateState } from "../lib/validate.js";

process.env.REQUIRE_AUTH = "1";
process.env.ADMIN_PASSWORD = "test-only-password";
process.env.SESSION_SECRET = "test-only-session-secret-with-more-than-32-characters";

function memoryDatabase() {
  let current = null;
  let version = 0;
  let nextSnapshot = 1;
  const snapshots = [];
  const sql = async (parts, ...values) => {
    const query = parts.join(" ").replace(/\s+/g, " ").trim();
    if (/^(CREATE TABLE|ALTER TABLE)/.test(query)) return [];
    if (query.includes("SELECT payload, version, updated_at FROM sim_inventory_state")) {
      return current ? [{ payload: structuredClone(current), version, updated_at: new Date() }] : [];
    }
    if (query.includes("SELECT COALESCE(MAX(chips_count)")) {
      return [{
        chips: Math.max(0, ...snapshots.map(x => x.chips_count)),
        moves: Math.max(0, ...snapshots.map(x => x.moves_count))
      }];
    }
    if (query.includes("INSERT INTO sim_inventory_state")) {
      if (current) return [];
      current = JSON.parse(values[0]);
      version = 1;
      return [{ version }];
    }
    if (query.startsWith("WITH old AS")) {
      const expected = values[0];
      if (!current || version !== expected) return [];
      snapshots.push({
        id: nextSnapshot++, version, saved_at: new Date(),
        chips_count: current.chips.length, moves_count: current.moves.length,
        payload: structuredClone(current)
      });
      current = JSON.parse(values[1]);
      version += 1;
      return [{ version }];
    }
    if (query.includes("SELECT version FROM sim_inventory_state")) return current ? [{ version }] : [];
    if (query.includes("DELETE FROM sim_inventory_snapshots")) return [];
    if (query.includes("SELECT 1 FROM sim_inventory_revoked")) return [];
    if (query.includes("SELECT id, version, saved_at, chips_count, moves_count FROM sim_inventory_snapshots")) {
      return snapshots.slice().sort((a,b) => b.id-a.id).map(({id,version,saved_at,chips_count,moves_count}) => ({id,version,saved_at,chips_count,moves_count}));
    }
    if (query.includes("SELECT id, version, saved_at, payload FROM sim_inventory_snapshots")) {
      return snapshots.filter(x => String(x.id) === String(values[0])).map(x => structuredClone(x));
    }
    throw new Error("SQL de teste não mapeado: " + query);
  };
  return sql;
}

const expires = String(Math.floor(Date.now() / 1000) + 3600);
const nonce = "a".repeat(32);
const signature = createHmac("sha256", process.env.SESSION_SECRET).update(expires + "." + nonce).digest("hex");
const cookie = "sim_inventory_session=" + encodeURIComponent(expires + "." + nonce + "." + signature);

function response() {
  return {
    statusCode: 200, headers: {}, body: "",
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; },
    end(body) { this.body = body; }
  };
}
async function call(handler, method, url, body, withSession = true, version = undefined) {
  const res = response();
  const headers = {};
  if (withSession) headers.cookie = cookie;
  if (version !== undefined) headers["if-match"] = String(version);
  await handler({ method, url, headers, body }, res);
  return { status: res.statusCode, headers: res.headers, data: res.body ? JSON.parse(res.body) : null };
}
function initialState() {
  return {
    chips: Array.from({length:5}, (_,i) => ({
      id: String(i+1), phone: "1199999000" + (i+1), stock: "utilizado",
      status: "disponivel", owner: "Responsável " + (i+1),
      boxId: 1, compartmentId: 1, position: i+1
    })),
    moves: [], boxes: [{id:1,name:"Caixa 01"}],
    compartmentLabels: {"1":"QUI – Manhã"},
    rawStock: {purchased:40,activatedUnused:35,movements:[]},
    postits: []
  };
}

test("valida nomes visuais dos compartimentos", () => {
  const valid = initialState();
  assert.deepEqual(validateState(valid), []);
  assert.ok(validateState({...valid, compartmentLabels: []}).some(x => x.includes("compartmentLabels")));
  assert.ok(validateState({...valid, compartmentLabels: {"abc":"Nome"}}).some(x => x.includes("Identificador")));
  assert.ok(validateState({...valid, compartmentLabels: {"1":"x".repeat(41)}}).some(x => x.includes("Nome visual")));
});

test("API autenticada: cadastro, edição, movimentação, exclusão, conflito e restauração", async () => {
  setSqlClientForTests(memoryDatabase());

  const denied = await call(stateHandler, "GET", "/api/state", undefined, false);
  assert.equal(denied.status, 401, "a leitura do inventário deve exigir sessão");

  const first = initialState();
  const created = await call(stateHandler, "PUT", "/api/state", first, true, 0);
  assert.equal(created.status, 200, JSON.stringify(created.data));
  assert.equal(created.data.version, 1);

  const read = await call(stateHandler, "GET", "/api/state");
  assert.equal(read.status, 200);
  assert.equal(read.data.state.chips.length, 5);
  assert.equal(read.data.state.compartmentLabels["1"], "QUI – Manhã");

  const edited = structuredClone(read.data.state);
  edited.chips[0].owner = "Responsável atualizado";
  edited.chips[0].compartmentId = 2;
  edited.chips[0].position = 10;
  edited.moves.push({
    action: "Movimentação", phone: edited.chips[0].phone,
    from: "Caixa 01 · SEG", to: "Caixa 01 · TER",
    date: new Date().toISOString()
  });
  const update = await call(stateHandler, "PUT", "/api/state", edited, true, 1);
  assert.equal(update.status, 200, JSON.stringify(update.data));
  assert.equal(update.data.version, 2);

  const afterEdit = await call(stateHandler, "GET", "/api/state");
  assert.equal(afterEdit.data.state.chips[0].owner, "Responsável atualizado");
  assert.equal(afterEdit.data.state.chips[0].compartmentId, 2);
  assert.equal(afterEdit.data.state.moves.length, 1);

  const deleted = structuredClone(afterEdit.data.state);
  deleted.chips = deleted.chips.filter(chip => chip.id !== "5");
  const remove = await call(stateHandler, "PUT", "/api/state", deleted, true, 2);
  assert.equal(remove.status, 200, JSON.stringify(remove.data));
  assert.equal(remove.data.version, 3);

  const conflict = await call(stateHandler, "PUT", "/api/state", deleted, true, 1);
  assert.equal(conflict.status, 409, "versão antiga não pode sobrescrever alterações recentes");

  const history = await call(historyHandler, "GET", "/api/history");
  assert.equal(history.status, 200);
  assert.ok(history.data.snapshots.length >= 2);
  const restoreId = history.data.snapshots[0].id;
  const restored = await call(historyHandler, "POST", "/api/history", {id:restoreId});
  assert.equal(restored.status, 200, JSON.stringify(restored.data));
  assert.equal(restored.data.version, 4);

  const finalState = await call(stateHandler, "GET", "/api/state");
  assert.equal(finalState.status, 200);
  assert.equal(finalState.data.state.chips.length, 5, "restauração deve recuperar o estado anterior à exclusão");
  assert.equal(finalState.data.state.chips[0].owner, "Responsável atualizado");
  assert.equal(finalState.data.state.moves.length, 1);
});

test("duas gravações concorrentes com a mesma versão: somente uma vence", async () => {
  setSqlClientForTests(memoryDatabase());
  const initial = await call(stateHandler, "PUT", "/api/state", initialState(), true, 0);
  assert.equal(initial.status, 200);
  const first = initialState(); first.chips[0].owner = "Edição A";
  const second = initialState(); second.chips[0].owner = "Edição B";
  const results = await Promise.all([
    call(stateHandler, "PUT", "/api/state", first, true, 1),
    call(stateHandler, "PUT", "/api/state", second, true, 1)
  ]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 409]);
  const finalState = await call(stateHandler, "GET", "/api/state");
  assert.ok(["Edição A", "Edição B"].includes(finalState.data.state.chips[0].owner));
});

test("a seção selecionada permanece após atualizar a página", async () => {
  const scriptPaths=["00-core-and-runtime.js","01-rendering-core.js","02-chip-imports.js","03-pages-and-reports.js","02-interactions.js"];
  const app=(await Promise.all(scriptPaths.map(path=>readFile(new URL("../web/scripts/"+path,import.meta.url),"utf8")))).join("\n");
  assert.match(app, /const PAGE_KEY="sim-inventory-current-page-v1"/);
  assert.match(app, /safeStorage\.get\(PAGE_KEY\)/);
  assert.match(app, /safeStorage\.set\(PAGE_KEY,p\)/);
});
