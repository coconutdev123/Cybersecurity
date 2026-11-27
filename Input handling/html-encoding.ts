// encoding/html.ts
const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
};

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'/]/g, (ch) => HTML_ENTITIES[ch]);
}

// encoding/attribute.ts — attribute values must be quoted AND encoded
export function escapeAttribute(value: string): string {
  // Same entities; always render as: <input value="${escapeAttribute(v)}">
  return escapeHtml(value);
}

export function escapeJsString(value: string): string {
  return value.replace(/[^a-zA-Z0-9,._]/g, (ch) => {
    const code = ch.charCodeAt(0);
    return code < 256
      ? `\\x${code.toString(16).padStart(2, '0')}`
      : `\\u${code.toString(16).padStart(4, '0')}`;
  });
}