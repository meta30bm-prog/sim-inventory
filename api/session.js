import { authenticated, authRequired, authConfigured, passwordMatches, setSession, clearSession, revokeSession, clientIp, loginLocked, loginFailed, loginSucceeded, json } from "../lib/server.js";

export default async function handler(req, res) {
  try {
    if (req.method === "GET") return json(res, 200, { authenticated: await authenticated(req), authRequired: authRequired(), configured: authConfigured() });
    if (req.method === "DELETE") {
      try { await revokeSession(req); } catch (e) { console.error("SIM Inventory revoke:", e); }
      clearSession(res);
      return json(res, 200, { ok: true });
    }
    if (req.method !== "POST") return json(res, 405, { error: "Método não permitido" });
    if (!authConfigured()) {
      return json(res, 503, { error: "Configure ADMIN_PASSWORD e SESSION_SECRET nas variáveis do Vercel." });
    }
    const ip = clientIp(req); // x-vercel-forwarded-for / x-real-ip (nunca o x-forwarded-for cru)
    if (await loginLocked(ip)) return json(res, 429, { error: "Muitas tentativas. Aguarde um minuto." });
    const password = req.body?.password;
    if (typeof password !== "string" || password.length > 200 || !passwordMatches(password)) {
      await loginFailed(ip);
      await new Promise(r => setTimeout(r, 500));
      return json(res, 401, { error: "Senha incorreta." });
    }
    await loginSucceeded(ip);
    setSession(res);
    return json(res, 200, { authenticated: true });
  } catch (error) {
    console.error("SIM Inventory session:", error);
    return json(res, 500, { error: "Falha ao acessar o banco de dados." });
  }
}
