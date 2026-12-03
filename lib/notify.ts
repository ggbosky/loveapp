import "server-only";

/**
 * Volitelné upozornění na telefon přes ntfy.sh (aplikace ntfy pro iOS/Android).
 * Zapne se nastavením NTFY_TOPIC – zvolte dlouhý náhodný název, protože kdo zná
 * název tématu, může zprávy číst. Posíláme jen obecnou zprávu, žádné soukromé odpovědi.
 */
export async function notifyAdmin(title: string, message: string) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return;
  const server = process.env.NTFY_SERVER ?? "https://ntfy.sh";
  const appUrl = process.env.APP_URL;
  try {
    await fetch(`${server}/${encodeURIComponent(topic)}`, {
      method: "POST",
      body: message,
      headers: {
        Title: encodeURIComponent(title).length === title.length ? title : `=?UTF-8?B?${Buffer.from(title).toString("base64")}?=`,
        Tags: "heart",
        ...(appUrl ? { Click: `${appUrl.replace(/\/$/, "")}/admin/plans` } : {}),
      },
      signal: AbortSignal.timeout(4000),
    });
  } catch (error) {
    console.error("[notify] Upozornění se nepodařilo odeslat:", error);
  }
}
