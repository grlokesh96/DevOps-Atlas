import { Marked } from "marked";
import type { Tokens } from "marked";
import hljs from "highlight.js";
import { slugify } from "./meta";
import type { Heading } from "./types";

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Only allow relative URLs and explicitly supported web/mail schemes.
export function safeMarkdownUrl(value: string): boolean {
  if (/[\u0000-\u0020\u007f\\]/.test(value)) return false;
  const scheme = /^[a-z][a-z0-9+.-]*:/i.exec(value);
  return !scheme || /^(https?|mailto):$/i.test(scheme[0]);
}

export function renderMarkdown(markdown: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();
  const marked = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      html(token: Tokens.HTML | Tokens.Tag) {
        return escapeHtml(token.text);
      },
      link(token: Tokens.Link) {
        const inner = this.parser.parseInline(token.tokens);
        if (!safeMarkdownUrl(token.href)) return inner;
        const title = token.title ? ' title="' + escapeHtml(token.title) + '"' : "";
        return '<a href="' + escapeHtml(token.href) + '"' + title + '>' + inner + '</a>';
      },
      image(token: Tokens.Image) {
        if (!safeMarkdownUrl(token.href)) return escapeHtml(token.text);
        const title = token.title ? ' title="' + escapeHtml(token.title) + '"' : "";
        return '<img src="' + escapeHtml(token.href) + '" alt="' + escapeHtml(token.text) + '"' + title + '>';
      },
      heading(token: Tokens.Heading) {
        const base = slugify(token.text) || "heading";
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        headings.push({ id, text: token.text, level: token.depth });
        const inner = this.parser.parseInline(token.tokens);
        return `<h${token.depth} id="${id}">${inner}</h${token.depth}>\n`;
      },
      code({ text, lang }: Tokens.Code) {
        const language = /^[a-zA-Z0-9_+-]*/.exec(lang || "")?.[0] ?? "";
        let highlighted = escapeHtml(text);
        try {
          if (language && hljs.getLanguage(language)) {
            highlighted = hljs.highlight(text, { language, ignoreIllegals: true }).value;
          }
        } catch {
          /* fall back to escaped text */
        }
        const label = language || "code";
        return `<pre class="code-block"><code class="hljs language-${escapeHtml(language)}" data-lang="${escapeHtml(label)}">${highlighted}</code></pre>\n`;
      },
    },
  });
  const html = marked.parse(markdown) as string;
  return { html, headings };
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function toPlain(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[^\n]*\n?/g, " "))
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_>|-]{1,3}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
