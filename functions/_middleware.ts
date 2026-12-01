interface Env {
  ASSETS: { fetch: (request: Request | string) => Promise<Response> };
}

const MAX_HTML_BYTES = 512 * 1024;

export function htmlToMarkdown(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : 'Senalogy';
  const desc = descMatch ? descMatch[1].trim() : '';

  const mainMatch =
    html.match(/<main[^>]*>([\s\S]*?)<\/main>/i) ||
    html.match(/<article[^>]*>([\s\S]*?)<\/article>/i) ||
    html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let body = mainMatch ? mainMatch[1] : html;

  body = body
    .replace(/<(script|style|noscript|svg)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n\n')
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => {
      const cleanHref = href.trim();
      if (/^(?:javascript|data|vbscript):/i.test(cleanHref)) {
        return label;
      }
      return `[${label}](${cleanHref})`;
    })
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<(p|div|section|br|tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&rarr;/g, '->')
    .replace(/&mdash;/g, '—')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const header = `# ${title}\n\n${desc ? `> ${desc}\n\n` : ''}`;
  return `${header}${body}\n`;
}

export const onRequest = async (context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}) => {
  const method = context.request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return context.next();
  }

  const accept = context.request.headers.get('accept') || '';
  const isHead = method === 'HEAD';

  let response: Response;
  if (isHead) {
    const getReq = new Request(context.request.url, {
      method: 'GET',
      headers: context.request.headers,
    });
    response = await context.env.ASSETS.fetch(getReq);
  } else {
    response = await context.next();
  }

  const ct = response.headers.get('content-type') || '';
  const contentLength = Number(response.headers.get('content-length') || '0');
  if (
    !accept.includes('text/markdown') ||
    !ct.includes('text/html') ||
    response.status >= 400 ||
    contentLength > MAX_HTML_BYTES
  ) {
    return isHead
      ? new Response(null, { status: response.status, headers: response.headers })
      : response;
  }

  const html = await response.text();
  if (html.length > MAX_HTML_BYTES) {
    return isHead
      ? new Response(null, { status: response.status, headers: response.headers })
      : new Response(html, { status: response.status, headers: response.headers });
  }

  const md = htmlToMarkdown(html);
  const approxTokens = Math.max(1, Math.ceil(md.length / 4));

  const headers = new Headers(response.headers);
  headers.set('Content-Type', 'text/markdown; charset=utf-8');
  headers.set('Vary', 'Accept');
  headers.set('x-markdown-tokens', String(approxTokens));
  headers.delete('Content-Length');

  return new Response(isHead ? null : md, {
    status: 200,
    headers,
  });
};
