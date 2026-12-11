const STORAGE_KEY = "aureon.diagnostic.v1";
const METRICS_KEY = "aureon.diagnostic.metrics.v1";
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const normalize = (value) => String(value ?? "").trim().replace(/\s+/g, " ");
const isValidContact = (value) => {
  const contact = normalize(value);
  if (!contact) return true; // contato opcional
  const digits = contact.replace(/\D/g, "");
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) return true; // e-mail
  return digits.length >= 10 && digits.length <= 15; // WhatsApp/telefone
};
export function validateIdentity(identity = {}) {
  const errors = {};
  const name = normalize(identity.name);
  if (name.length < 2) errors.name = "Informe seu nome.";
  if (!isValidContact(identity.contact)) errors.contact = "Informe um WhatsApp ou e-mail válido, ou deixe em branco.";
  return { valid: Object.keys(errors).length === 0, errors };
}
// Medição mínima, só local (localStorage): nada é enviado para fora.
export function readMetrics(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(METRICS_KEY) || "{}");
    return { completed: Number(parsed.completed) || 0, kiwifyClicks: Number(parsed.kiwifyClicks) || 0, whatsappClicks: Number(parsed.whatsappClicks) || 0 };
  } catch { return { completed: 0, kiwifyClicks: 0, whatsappClicks: 0 }; }
}
export function bumpMetric(storage, key) {
  if (!["completed", "kiwifyClicks", "whatsappClicks"].includes(key)) return readMetrics(storage);
  const metrics = readMetrics(storage);
  metrics[key] += 1;
  try { storage.setItem(METRICS_KEY, JSON.stringify(metrics)); } catch { /* armazenamento indisponível: ignora */ }
  return metrics;
}
export function readUtm(search = "") { const params = new URLSearchParams(search); return {source:params.get("utm_source")||"",medium:params.get("utm_medium")||"",campaign:params.get("utm_campaign")||"",content:params.get("utm_content")||""}; }
export function createSession(utm={}){const now=Date.now();return{id:globalThis.crypto?.randomUUID?.()||`session-${now}`,createdAt:now,updatedAt:now,step:"start",identity:{},route:"",questionIndex:0,answers:{},utm:{source:utm.source||"",medium:utm.medium||"",campaign:utm.campaign||"",content:utm.content||""}};}
export function saveSession(storage,session){storage.setItem(STORAGE_KEY,JSON.stringify({...session,updatedAt:Date.now()}));}
export function loadSession(storage){try{const raw=storage.getItem(STORAGE_KEY);if(!raw)return null;const session=JSON.parse(raw);if(!session||typeof session!=="object"||!Number.isFinite(session.updatedAt)||Date.now()-session.updatedAt>MAX_AGE_MS){storage.removeItem(STORAGE_KEY);return null;}return session;}catch{storage.removeItem(STORAGE_KEY);return null;}}
export function clearSession(storage){storage.removeItem(STORAGE_KEY);}
