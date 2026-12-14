import { authenticated, authRequired, authConfigured, passwordMatches, setSession, clearSession, json } from "../lib/server.js";

const fails = new Map(); // freio simples por IP (por instância)
export default async function handler(req, res) {
  if (req.method === "GET") return json(res, 200, { authenticated: authenticated(req), authRequired: authRequired(), configured: authConfigured() });
  if (req.method === "DELETE") { clearSession(res); return json(res, 200, { ok: true }); }
  if (req.method !== "POST") return json(res, 405, { error: "Método não permitido" });
  if (!authConfigured()) {
    return json(res, 503, { error: "Configure ADMIN_PASSWORD e SESSION_SECRET nas variáveis do Vercel." });
  }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  const f = fails.get(ip) || { n: 0, until: 0 };
  if (f.until > Date.now()) return json(res, 429, { error: "Muitas tentativas. Aguarde um minuto." });
  const password = req.body?.password;
  if (typeof password !== "string" || password.length > 200 || !passwordMatches(password)) {
    f.n += 1;
    if (f.n >= 5) { f.until = Date.now() + 60_000; f.n = 0; }
    fails.set(ip, f);
    await new Promise(r => setTimeout(r, 500));
    return json(res, 401, { error: "Senha incorreta." });
  }
  fails.delete(ip);
  setSession(res);
  return json(res, 200, { authenticated: true });
}
