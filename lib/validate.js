// Validação do estado do inventário (servidor). Mantém só o que o app conhece e recusa lixo.
export const STOCKS = ["nao_ativado", "ativado", "utilizado"];
export const STATUSES = ["disponivel", "em_uso", "bloqueado", "retirado"];
export const BAN_STATUSES = ["", "ok", "limitado", "restrito", "banido", "desativado"];
const TOP_KEYS = ["chips", "moves", "boxes", "compartmentLabels", "rawStock", "postits"];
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
  const phones = new Map();
  const maxBan = Date.now() + 36 * 3600 * 1000; // hoje + 1 dia de tolerância (fuso)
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
    // integridade (N4)
    if (c.banDate && isStr(c.banDate, 40) && Date.parse(c.banDate) > maxBan) bad("Chip " + i + ": data de banimento no futuro.");
    if (Number.isInteger(c.boxId) && !boxIds.has(c.boxId)) bad("Chip " + i + ": caixa " + c.boxId + " não existe.");
    if (Number.isInteger(c.position) && (c.position < 1 || c.position > 40)) bad("Chip " + i + ": posição fora de 1 a 40.");
    if (Number.isInteger(c.compartmentId)) {
      const box = Math.floor((c.compartmentId - 1) / 28) + 1;
      if (c.compartmentId < 1 || !boxIds.has(box)) bad("Chip " + i + ": compartimento " + c.compartmentId + " não pertence a nenhuma caixa existente.");
      else if (Number.isInteger(c.boxId) && c.boxId !== box) bad("Chip " + i + ": compartimento não pertence à caixa informada.");
    }
    if (isStr(c.phone, 40) && c.stock !== "retirado") {
      let d = c.phone.replace(/\D/g, "");
      if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
      if (phones.has(d)) bad("Chip " + i + ": telefone repetido (igual ao do chip " + phones.get(d) + ").");
      else phones.set(d, i);
    }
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
  if (state.compartmentLabels !== undefined) {
    const labels = state.compartmentLabels;
    if (!isObj(labels)) bad("'compartmentLabels' deve ser um objeto.");
    else {
      const entries = Object.entries(labels);
      if (entries.length > 5000) bad("'compartmentLabels' excede o limite de 5000 nomes.");
      for (const [id, label] of entries) {
        if (!/^[1-9]\\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
          bad("Identificador inválido em 'compartmentLabels': " + id.slice(0, 40));
          continue;
        }
        if (!isStr(label, 40) || !label.trim()) bad("Nome visual inválido para o compartimento " + id + ".");
      }
    }
  }
  if (state.postits !== undefined && !Array.isArray(state.postits)) bad("'postits' deve ser uma lista.");
  return errors;
}

// Perda grande de dados sem confirmação explícita é recusada.
// baseline = { chips, moves, current }: maior estado conhecido (atual ou dos snapshots das últimas 24 h); current = chips no estado atual.
export function shrinkProblem(baseline, next) {
  if (!baseline) return null;
  const cc = baseline.chips, nc = next.chips.length;
  if ((baseline.current ?? cc) > 0 && nc === 0) return { empty: true, message: "Estado vazio recusado: a base tem " + (baseline.current ?? cc) + " chips e o novo estado não tem nenhum." };
  if (cc >= 5 && nc < cc * 0.8) return { empty: false, message: "Gravação recusada: o novo estado teria " + nc + " chips, mais de 20% abaixo do maior estado das últimas 24 h (" + cc + ")." };
  const cm = baseline.moves, nm = next.moves.length;
  if (cm >= 5 && nm < cm * 0.8) return { empty: false, message: "Gravação recusada: o novo estado teria " + nm + " movimentações, mais de 20% abaixo do maior estado das últimas 24 h (" + cm + ")." };
  return null;
}
