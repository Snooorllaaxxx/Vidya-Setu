import { writeFile } from 'node:fs/promises';

const [url, output, title, license] = process.argv.slice(2);
if (!url || !output || !title || !license) {
  console.error('Usage: node content-pipeline/fetch-source.mjs URL output.txt "Title" "License or permission"');
  process.exit(1);
}
const response = await fetch(url);
if (!response.ok) throw new Error('Source download failed: HTTP ' + response.status);
const type = response.headers.get('content-type') || '';
if (!/text\/(plain|html)/i.test(type)) throw new Error('Use a plain text or HTML source');
let text = await response.text();
if (/text\/html/i.test(type)) {
  text = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(p|div|h[1-6]|li|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'");
}
text = text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n/g, '\n\n').trim();
if (!text) throw new Error('Source has no readable text');
await writeFile(output, text + '\n');
await writeFile(output + '.source.json', JSON.stringify({ title, license, url: response.url }, null, 2) + '\n');
console.log('Source and attribution saved. Check the extracted text and permissions before generation.');
