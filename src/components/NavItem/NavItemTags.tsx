import { JsMarkdown } from "../Markdown";
import type { JsNavItemData } from "../../types";
import "./NavItemTags.css";

export interface JsNavItemTagsProps {
  item: JsNavItemData;
  className?: string;
}

export function JsNavItemTags({ item, className = "" }: JsNavItemTagsProps) {
  if (typeof item.tags === "string" && item.tags.length > 0) {
    return (
      <JsMarkdown
        parse={true}
        allowLinks={false}
        textTestId={item.dataTestId ? `${item.dataTestId}:tags` : ""}
        val={item.tags}
        className={["js-nav-item-tags", "js-nav-item-tags--md", className]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }

  if (Array.isArray(item.tags) && item.tags.length > 0) {
    return (
      <span
        className={["js-nav-item-tags", className].filter(Boolean).join(" ")}
      >
        {item.tags.map((tag, i) => (
          <span key={i} className="js-nav-item-tags__item">
            <span className="js-tag">{tag}</span>
          </span>
        ))}
      </span>
    );
  }

  return null;
}
