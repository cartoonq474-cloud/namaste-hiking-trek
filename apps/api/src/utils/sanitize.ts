/**
 * Strict server-side HTML sanitizer for rich-text blog articles.
 * Removes dangerous elements (<script>, <iframe>, <object>, <style>, <form>),
 * strips all inline event handlers (on*), and blocks javascript:/data: URIs.
 */
export function sanitizeRichHtml(raw: string): string {
  if (!raw) return '';

  let clean = raw
    // Remove dangerous tag blocks completely
    .replace(/<(script|style|iframe|object|embed|form|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button|meta|link|base)[^>]*\/?>/gi, '')
    // Strip HTML comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Strip inline event handlers (onclick=, onerror=, onload=, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript: and vbscript: and data:text/html URIs in href/src
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data)\s*:[^"']*\2/gi, '$1="#"');

  return clean.trim();
}

export function estimateReadingTimeMinutes(text: string): number {
  const plain = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / 220));
}
