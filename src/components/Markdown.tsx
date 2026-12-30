import { useMemo, type HTMLAttributes } from "react";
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

export interface ParseInlineMarkdownOptions {
  allowLinks?: boolean;
  features?: {
    links?: boolean;
    bold?: boolean;
    italic?: boolean;
    tags?: boolean;
  };
}

const KNOWN_FEATURE_TOKENS = new Set([
  "link",
  "links",
  "bold",
  "strong",
  "b",
  "italic",
  "em",
  "i",
  "tag",
  "tags",
]);

function resolveMarkdownFeatures(parse: JsParseMarkdown): {
  enabled: boolean;
  links: boolean;
  bold: boolean;
  italic: boolean;
  tags: boolean;
} {
  if (Array.isArray(parse)) {
    if (parse.length === 0) {
      return { enabled: false, links: false, bold: false, italic: false, tags: false };
    }
    const lower = parse.map((t) => String(t).toLowerCase());
    if (lower.includes("*") || lower.includes("all")) {
      return { enabled: true, links: true, bold: true, italic: true, tags: true };
    }
    const hasKnownToken = lower.some((t) => KNOWN_FEATURE_TOKENS.has(t));
    if (!hasKnownToken) {
      return { enabled: true, links: true, bold: true, italic: true, tags: true };
    }
    return {
      enabled: true,
      links: lower.includes("link") || lower.includes("links"),
      bold: lower.includes("bold") || lower.includes("strong") || lower.includes("b"),
      italic: lower.includes("italic") || lower.includes("em") || lower.includes("i"),
      tags: lower.includes("tag") || lower.includes("tags"),
    };
  }
  const enabled = Boolean(parse);
  return {
    enabled,
    links: enabled,
    bold: enabled,
    italic: enabled,
    tags: enabled,
  };
}

export function parseInlineMarkdown(
  raw: string,
  options: ParseInlineMarkdownOptions = {}
): string {
  if (!raw) return "";
  const allowLinks = options.allowLinks !== false;
  const feat = {
    links: options.features?.links ?? true,
    bold: options.features?.bold ?? true,
    italic: options.features?.italic ?? true,
    tags: options.features?.tags ?? true,
  };

  let output = escapeHtml(raw);
  const placeholders: string[] = [];
  const stash = (html: string): string => {
    const idx = placeholders.length;
    placeholders.push(html);
    return `\u0000JSMD${idx}\u0000`;
  };

  // Markdown links: [Label](https://example.com)
  if (feat.links) {
    output = output.replace(
      /\[([^\]]+)\]\(([^)\s]+)\)/g,
      (_match, label: string, url: string) => {
        if (!allowLinks || !isSafeUrl(url)) return label;
        return stash(
          `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
        );
      }
    );
  }

  // Standalone safe URLs (tokenized before bold/italic so URLs with * or _ stay intact)
  if (feat.links && allowLinks) {
    output = output.replace(
      /(^|\s)(https?:\/\/[^\s<\u0000]+)/g,
      (match, lead: string, url: string) => {
        if (!isSafeUrl(url)) return match;
        return `${lead}${stash(
          `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
        )}`;
      }
    );
  }

  // Bold: **text** or *text*
  if (feat.bold) {
    output = output.replace(/\*\*([^*<\n\u0000]+)\*\*/g, "<strong>$1</strong>");
    output = output.replace(
      /(?<!\*)\*([^*<\n\u0000]+)\*(?!\*)/g,
      "<strong>$1</strong>"
    );
  }

  // Italic: _text_
  if (feat.italic) {
    output = output.replace(
      /(^|\s)_([^_<\n\u0000]+)_(?=\s|$|[.,!?;:])/g,
      "$1<em>$2</em>"
    );
  }

  // Colored tags: bl[Info], gn[Active], rd[Alert], etc.
  if (feat.tags) {
    output = output.replace(
      /(^|\s)([a-z]{2})\[([^[\]<\n\u0000]+)\](?=\s|$|[.,!?;:])/gi,
      (match, lead: string, code: string, text: string) => {
        const key = code.toLowerCase();
        if (!VALID_TAG_COLORS.has(key)) return match;
        return `${lead}<span class="js-tag js-tag--${key}">${text}</span>`;
      }
    );

    // Default tags: [Tag]
    output = output.replace(
      /(^|\s)\[([^[\]<\n\u0000]+)\](?=\s|$|[.,!?;:])/g,
      '$1<span class="js-tag">$2</span>'
    );
  }

  // Restore stashed anchor tags
  if (placeholders.length > 0) {
    output = output.replace(
      /\u0000JSMD(\d+)\u0000/g,
      (_m, idx: string) => placeholders[Number(idx)] ?? ""
    );
  }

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

export interface JsMarkdownProps extends HTMLAttributes<HTMLSpanElement> {
  val?: string;
  parse?: JsParseMarkdown;
  allowLinks?: boolean;
  showTitle?: boolean;
  textTestId?: string;
  className?: string;
}

export function JsMarkdown({
  val = "",
  parse = false,
  allowLinks = true,
  showTitle = false,
  textTestId = "",
  className = "",
  title,
  ...rest
}: JsMarkdownProps) {
  const features = useMemo(() => resolveMarkdownFeatures(parse), [parse]);
  const shouldParse = features.enabled;

  const parsedHtml = useMemo(
    () =>
      shouldParse
        ? parseInlineMarkdown(val, { allowLinks, features })
        : "",
    [shouldParse, val, allowLinks, features]
  );

  const resolvedTitle = useMemo(() => {
    if (title !== undefined) return title;
    if (!showTitle) return undefined;
    return shouldParse ? stripInlineMarkdown(val) : val || undefined;
  }, [title, showTitle, shouldParse, val]);

  const classes = ["js-md", className].filter(Boolean).join(" ");

  if (shouldParse) {
    return (
      <span
        {...rest}
        className={classes}
        title={resolvedTitle}
        data-test-id={textTestId || undefined}
        dangerouslySetInnerHTML={{ __html: parsedHtml }}
      />
    );
  }

  return (
    <span
      {...rest}
      className={classes}
      title={resolvedTitle}
      data-test-id={textTestId || undefined}
    >
      {val}
    </span>
  );
}
