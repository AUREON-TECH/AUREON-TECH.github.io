// Captura de leads do Diagnóstico AUREON (27/12/2026).
// Quando a pessoa deixa nome/contato e vê o resultado, o lead é enviado
// para o e-mail da AUREON via FormSubmit (gratuito). Sem contato, nada sai.
// O botão de WhatsApp do resultado já leva a mensagem pré-preenchida.
const LEAD_ENDPOINT = "https://formsubmit.co/ajax/242c168ff7192d3b756f666f457dc768";
let sentFor = "";
function sessionData() {
  try { return JSON.parse(localStorage.getItem("aureon.diagnostic.v1") || "{}"); } catch { return {}; }
}
function sendLead() {
  const s = sessionData();
  const name = (s.identity?.name || "").trim();
  const contact = (s.identity?.contact || "").trim();
  if (!name && !contact) return;
  const key = `${s.id || ""}:${name}:${contact}`;
  if (key === sentFor) return;
  sentFor = key;
  const route = s.route === "build" ? "Quer aplicativo para o negócio" : "Quer criar o próprio aplicativo";
  const answers = Object.entries(s.answers || {}).map(([k, v]) => `${k}: ${v}`).join(" | ");
  const utm = [s.utm?.source, s.utm?.medium, s.utm?.campaign, s.utm?.content].filter(Boolean).join(" / ");
  fetch(LEAD_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({
      _subject: `Novo lead do Diagnóstico AUREON: ${name || contact}`,
      nome: name || "Não informado",
      contato: contact || "Não informado",
      caminho: route,
      respostas: answers || "-",
      recomendacao: s.recommendation?.title || "-",
      origem: utm || "direto",
      _template: "table"
    })
  }).catch(() => { /* lead também chega pelo botão de WhatsApp */ });
}
document.querySelector("#identity-form")?.addEventListener("submit", () => setTimeout(sendLead, 300));
document.querySelector("[data-action='skip-identity']")?.addEventListener("click", () => setTimeout(sendLead, 300));
// Deixa claro que o botão de WhatsApp envia o diagnóstico pronto pro Raphael.
setInterval(() => {
  const btn = document.querySelector("#support-button");
  if (btn && !btn.hidden && btn.textContent.includes("dúvida")) {
    btn.textContent = "Enviar meu diagnóstico no WhatsApp";
  }
}, 500);
