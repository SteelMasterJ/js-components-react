import { JsMarkdown } from "../Markdown";
import type { JsNavItemData, JsParseMarkdown } from "../../types";
import "./NavItemLabels.css";

export interface JsNavItemLabelsProps {
  item: JsNavItemData;
  parseMarkdown?: JsParseMarkdown;
  wrap?: boolean;
  wrapLabel?: boolean;
  wrapSubLabel?: boolean;
  className?: string;
}

export function JsNavItemLabels({
  item,
  parseMarkdown = "",
  wrap = false,
  wrapLabel = false,
  wrapSubLabel = false,
  className = "",
}: JsNavItemLabelsProps) {
  if (!item.label && !item.subLabel) return null;

  const resolvedParse =
    item.parseMarkdown !== undefined ? item.parseMarkdown : parseMarkdown;

  const shouldParseLabel =
    typeof resolvedParse === "boolean"
      ? resolvedParse
      : Boolean(String(resolvedParse || "").match(/label|\*/));

  const shouldParseSubLabel =
    typeof resolvedParse === "boolean"
      ? resolvedParse
      : Boolean(String(resolvedParse || "").match(/subLabel|\*/));

  const shouldWrapLabel = Boolean(
    wrap || wrapLabel || item.wrap || item.wrapLabel
  );
  const shouldWrapSubLabel = Boolean(
    wrap || wrapSubLabel || item.wrap || item.wrapSubLabel
  );

  return (
    <span className={["js-nav-item-labels", className].filter(Boolean).join(" ")}>
      {item.label && (
        <span
          className={[
            "js-nav-item-labels__main",
            shouldWrapLabel ? "js-nav-item-labels--wrap" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <JsMarkdown
            parse={shouldParseLabel}
            allowLinks={false}
            val={item.label}
            textTestId={item.dataTestId ? `${item.dataTestId}:label` : ""}
          />
        </span>
      )}
      {item.subLabel && (
        <span
          className={[
            "js-nav-item-labels__sub",
            shouldWrapSubLabel ? "js-nav-item-labels--wrap" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <JsMarkdown
            parse={shouldParseSubLabel}
            allowLinks={false}
            val={item.subLabel}
            textTestId={item.dataTestId ? `${item.dataTestId}:sublabel` : ""}
          />
        </span>
      )}
    </span>
  );
}
