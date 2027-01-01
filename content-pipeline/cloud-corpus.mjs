export function extractReference(html, limit = 4000) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html;
  const text = main.replace(/<(script|style|nav|header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|h[1-6]|li|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+/g, ' ').trim();
  const start = Math.max(0, text.search(/learning objectives/i));
  return text.slice(start, start + limit);
}

export async function fetchReference(reference, fetcher = fetch) {
  const response = await fetcher(reference.url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Reference download failed: HTTP ' + response.status);
  const text = extractReference(await response.text());
  if (!text) throw new Error('Reference is empty');
  return text;
}
