// Validação do estado do inventário (servidor). Mantém só o que o app conhece e recusa lixo.
export const STOCKS = ["nao_ativado", "ativado", "utilizado"];
export const STATUSES = ["disponivel", "em_uso", "bloqueado", "retirado"];
export const BAN_STATUSES = ["", "ok", "limitado", "restrito", "banido", "desativado"];
const TOP_KEYS = ["chips", "moves", "boxes", "rawStock", "postits"];
const MAX_STR = 2000;
const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const isStr = (v, max = MAX_STR) => typeof v === "string" && v.length <= max;
const optStr = (v, max = MAX_STR) => v === undefined || v === null || isStr(v, max);
const optInt = v => v === undefined || v === null || Number.isInteger(v);
const optDate = v => v === undefined || v === null || (isStr(v, 40) && (v === "" || !Number.isNaN(Date.parse(v))));

export function validateState(state) {
  const errors = [];
  const bad = msg => { if (errors.length < 10) errors.push(msg); };
  if (!isObj(state)) return ["O estado deve ser um objeto."];
  for (const k of Object.keys(state)) if (!TOP_KEYS.includes(k)) bad("Campo desconhecido no estado: " + k.slice(0, 40));
  for (const k of ["chips", "moves", "boxes"]) if (!Array.isArray(state[k])) bad("'" + k + "' deve ser uma lista.");
  if (errors.length) return errors;

  if (!state.boxes.length) bad("É preciso haver pelo menos uma caixa.");
  const boxIds = new Set();
  state.boxes.forEach((b, i) => {
    if (!isObj(b) || !Number.isInteger(b.id) || b.id < 1 || !isStr(b.name, 200) || !b.name.trim()) return bad("Caixa inválida na posição " + i + ".");
    if (boxIds.has(b.id)) bad("Caixa com id repetido: " + b.id);
    boxIds.add(b.id);
  });

  const ids = new Set();
  state.chips.forEach((c, i) => {
    if (!isObj(c)) return bad("Chip inválido (não é objeto) na posição " + i + ".");
    if (!isStr(c.id, 100) || !c.id.trim()) return bad("Chip sem id válido na posição " + i + ".");
    if (ids.has(c.id)) return bad("Chip com id repetido: " + c.id.slice(0, 40));
    ids.add(c.id);
    if (!isStr(c.phone, 40) || !/^\+?[\d\s().-]{10,25}$/.test(c.phone) || c.phone.replace(/\D/g, "").length < 10 || c.phone.replace(/\D/g, "").length > 13) bad("Chip " + i + ": telefone inválido.");
    if (!STOCKS.includes(c.stock)) bad("Chip " + i + ": estoque inválido.");
    if (!STATUSES.includes(c.status)) bad("Chip " + i + ": situação inválida.");
    if (c.banStatus !== undefined && c.banStatus !== null && !BAN_STATUSES.includes(c.banStatus)) bad("Chip " + i + ": status Meta inválido.");
    for (const f of ["operator", "owner", "iccid", "notes", "farolAccount", "farolInbox", "bmName", "bmId", "banNote", "banSource", "farolSyncedAt", "createdAt", "updatedAt"])
      if (!optStr(c[f], f === "notes" || f === "banNote" ? 5000 : MAX_STR)) bad("Chip " + i + ": campo '" + f + "' deve ser texto.");
    if (c.bmId && !/^\d{1,30}$/.test(c.bmId)) bad("Chip " + i + ": ID da BM deve ter só dígitos.");
    if (!optDate(c.banDate)) bad("Chip " + i + ": data de banimento inválida.");
    for (const f of ["boxId", "compartmentId", "position"]) if (!optInt(c[f])) bad("Chip " + i + ": '" + f + "' deve ser número inteiro.");
    for (const f of ["farolLinks", "farolLinksRemoved"])
      if (c[f] !== undefined && (!Array.isArray(c[f]) || c[f].length > 100 || !c[f].every(x => isStr(x, 200)))) bad("Chip " + i + ": '" + f + "' deve ser lista de textos.");
    if (c.manualFields !== undefined && !isObj(c.manualFields)) bad("Chip " + i + ": 'manualFields' inválido.");
  });

  state.moves.forEach((m, i) => {
    if (!isObj(m)) return bad("Movimentação inválida na posição " + i + ".");
    if (!isStr(m.action, 300) || !isStr(m.phone, 40) || !optStr(m.from, 500) || !optStr(m.to, 500) || !optStr(m.id, 100) || !isStr(m.date, 40)) bad("Movimentação " + i + " com campos inválidos.");
  });

  if (state.rawStock !== undefined) {
    const r = state.rawStock;
    if (!isObj(r) || !Number.isFinite(r.purchased) || !Number.isFinite(r.activatedUnused) || r.purchased < 0 || r.activatedUnused < 0 || !Array.isArray(r.movements)) bad("Estoque de matéria-prima inválido.");
    else r.movements.forEach((m, i) => {
      if (!isObj(m) || !isStr(m.action, 400) || !isStr(m.date, 40) || !Number.isFinite(m.quantity) || !Number.isFinite(m.purchased) || !Number.isFinite(m.activatedUnused)) bad("Movimento de estoque " + i + " inválido.");
    });
  }
  if (state.postits !== undefined && !Array.isArray(state.postits)) bad("'postits' deve ser uma lista.");
  return errors;
}

// Perda grande de dados sem confirmação explícita é recusada.
export function shrinkProblem(current, next) {
  if (!current || !Array.isArray(current.chips)) return null;
  const cc = current.chips.length, nc = next.chips.length;
  if (cc > 0 && nc === 0) return { empty: true, message: "Estado vazio recusado: a base tem " + cc + " chips e o novo estado não tem nenhum." };
  if (cc >= 5 && nc < cc * 0.8) return { empty: false, message: "Gravação recusada: o novo estado perderia " + (cc - nc) + " de " + cc + " chips (mais de 20%)." };
  const cm = (current.moves || []).length, nm = next.moves.length;
  if (cm >= 5 && nm < cm * 0.8) return { empty: false, message: "Gravação recusada: o novo estado perderia " + (cm - nm) + " de " + cm + " movimentações (mais de 20%)." };
  return null;
}
