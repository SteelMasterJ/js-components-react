import { useMemo } from "react";
import { escapeHtml, isSafeUrl } from "../utils/sanitize";
import type { JsParseMarkdown } from "../types";
import "./Markdown.css";

const VALID_TAG_COLORS = new Set([
  "bl",
  "db",
  "lb",
  "lt",
  "wh",
  "dk",
  "yw",
  "or",
  "pu",
  "gn",
  "rd",
]);

export function parseInlineMarkdown(raw: string): string {
  if (!raw) return "";
  let output = escapeHtml(raw);

  // Markdown links: [Label](https://example.com)
  output = output.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_match, label: string, url: string) => {
      if (!isSafeUrl(url)) return label;
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
  );

  // Bold: **text** or *text*
  output = output.replace(/\*\*([^*<\n]+)\*\*/g, "<strong>$1</strong>");
  output = output.replace(/(?<!\*)\*([^*<\n]+)\*(?!\*)/g, "<strong>$1</strong>");

  // Italic: _text_
  output = output.replace(
    /(^|\s)_([^_<\n]+)_(?=\s|$|[.,!?;:])/g,
    "$1<em>$2</em>"
  );

  // Colored tags: bl[Info], gn[Active], rd[Alert], etc.
  output = output.replace(
    /(^|\s)([a-z]{2})\[([^[\]<\n]+)\](?=\s|$|[.,!?;:])/gi,
    (match, lead: string, code: string, text: string) => {
      const key = code.toLowerCase();
      if (!VALID_TAG_COLORS.has(key)) return match;
      return `${lead}<span class="js-tag js-tag--${key}">${text}</span>`;
    }
  );

  // Default tags: [Tag]
  output = output.replace(
    /(^|\s)\[([^[\]<\n]+)\](?=\s|$|[.,!?;:])/g,
    '$1<span class="js-tag">$2</span>'
  );

  // Standalone safe URLs
  output = output.replace(
    /(^|\s)(https?:\/\/[^\s<]+)/g,
    (match, lead: string, url: string) => {
      if (!isSafeUrl(url)) return match;
      return `${lead}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`;
    }
  );

  return output;
}

export function stripInlineMarkdown(raw: string): string {
  if (!raw) return "";
  return String(raw)
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/\*\*([^*<\n]+)\*\*/g, "$1")
    .replace(/\*([^*<\n]+)\*/g, "$1")
    .replace(/(^|\s)_([^_<\n]+)_(?=\s|$|[.,!?;:])/g, "$1$2")
    .replace(/(^|\s)[a-z]{2}\[([^[\]<\n]+)\]/gi, "$1$2")
    .replace(/\[([^[\]<\n]+)\]/g, "$1")
    .trim();
}

export interface JsMarkdownProps {
  val?: string;
  parse?: JsParseMarkdown;
  showTitle?: boolean;
  textTestId?: string;
  className?: string;
}

export function JsMarkdown({
  val = "",
  parse = false,
  showTitle = false,
  textTestId = "",
  className = "",
}: JsMarkdownProps) {
  const shouldParse = Array.isArray(parse) ? parse.length > 0 : Boolean(parse);

  const parsedHtml = useMemo(
    () => (shouldParse ? parseInlineMarkdown(val) : ""),
    [shouldParse, val]
  );

  const plainText = useMemo(
    () => (shouldParse && showTitle ? stripInlineMarkdown(val) : undefined),
    [shouldParse, showTitle, val]
  );

  const classes = ["js-md", className].filter(Boolean).join(" ");

  if (shouldParse) {
    return (
      <span
        className={classes}
        title={plainText}
        data-test-id={textTestId || undefined}
        dangerouslySetInnerHTML={{ __html: parsedHtml }}
      />
    );
  }

  return (
    <span className={classes} data-test-id={textTestId || undefined}>
      {val}
    </span>
  );
}
