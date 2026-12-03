import "server-only";
import type { Person } from "@/lib/people";

/**
 * Volitelné upozornění na telefon přes ntfy.sh (aplikace ntfy pro iOS/Android).
 * NTFY_TOPIC_KAJA / NTFY_TOPIC_VERCA = téma, ke kterému je daná osoba v aplikaci ntfy přihlášená
 * (NTFY_TOPIC je starší název Kájova tématu). Zvolte dlouhé náhodné názvy – kdo zná název, může zprávy číst.
 * Posíláme jen obecnou zprávu, nikdy obsah vzkazů.
 */
function topicFor(person: Person) {
  return person === "kaja" ? process.env.NTFY_TOPIC_KAJA || process.env.NTFY_TOPIC : process.env.NTFY_TOPIC_VERCA;
}

export async function notifyPerson(person: Person, title: string, message: string, path = "/dashboard") {
  const topic = topicFor(person);
  if (!topic) return;
  const server = process.env.NTFY_SERVER ?? "https://ntfy.sh";
  const appUrl = process.env.APP_URL;
  try {
    await fetch(`${server}/${encodeURIComponent(topic)}`, {
      method: "POST",
      body: message,
      headers: {
        // Hlavičky musí být ASCII – diakritiku v titulku zakódujeme podle RFC 2047.
        Title: `=?UTF-8?B?${Buffer.from(title).toString("base64")}?=`,
        Tags: "heart",
        ...(appUrl ? { Click: `${appUrl.replace(/\/$/, "")}${path}` } : {}),
      },
      signal: AbortSignal.timeout(4000),
    });
  } catch (error) {
    console.error("[notify] Upozornění se nepodařilo odeslat:", error);
  }
}
