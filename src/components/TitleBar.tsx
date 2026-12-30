import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsNavItem } from "./NavItem";
import { JsPanelNav } from "./PanelNav";
import {
  resolveHref,
  resolveSafeHref,
  useJsConfig,
} from "../context/JsProvider";
import { isSafeUrl } from "../utils/sanitize";
import type {
  JsCompactSize,
  JsDropSize,
  JsHeadingLevel,
  JsIconProp,
  JsLinkComponent,
  JsNavItemData,
  JsParseMarkdown,
  JsTheme,
  JsTitleBarCrumb,
} from "../types";
import "./TitleBar.css";

export interface JsTitleBarProps
  extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  headingLevel?: JsHeadingLevel;
  title?: string;
  subTitle?: string;
  label?: string;
  subLabel?: string;
  icon?: JsIconProp;
  description?: string;
  img?: string;
  imgAlt?: string;
  background?: string;
  buttons?: JsNavItemData[];
  bannerLabel?: string;
  bannerButtons?: JsNavItemData[];
  bannerBackground?: string;
  bannerBackgroundDark?: boolean;
  bannerIcon?: JsIconProp;
  actionsLabel?: string;
  buttonSize?: JsCompactSize;
  parseMarkdown?: JsParseMarkdown;
  crumbs?: JsTitleBarCrumb[];
  drop?: JsNavItemData[];
  dropTabs?: boolean;
  dropTabSelected?: number;
  dropSize?: JsDropSize;
  dropTheme?: JsTheme;
  dark?: boolean;
  actions?: ReactNode;
  linkComponent?: JsLinkComponent;
  className?: string;
  children?: ReactNode;
}

export const JsTitleBar = forwardRef<HTMLElement, JsTitleBarProps>(
  function JsTitleBar(
    {
      headingLevel = 1,
      title = "",
      subTitle = "",
      label = "Title",
      subLabel = "",
      icon = "",
      description = "",
      img = "",
      imgAlt = "",
      background = "",
      buttons = [],
      bannerLabel = "",
      bannerButtons = [],
      bannerBackground = "",
      bannerBackgroundDark = false,
      bannerIcon = "",
      actionsLabel = "",
      buttonSize = "md",
      parseMarkdown = "",
      crumbs = [],
      drop = [],
      dropTabs = false,
      dropTabSelected = 0,
      dropSize = "auto",
      dropTheme = "dark",
      dark = false,
      actions,
      linkComponent: linkComponentProp,
      className = "",
      children,
      ...rest
    },
    ref
  ) {
    const config = useJsConfig();
    const LinkComp = linkComponentProp ?? config.linkComponent;

    const resolvedTitle = title || label;
    const resolvedSubTitle = subTitle || subLabel;
    const hasDrop = Boolean(Array.isArray(drop) && drop.length > 0);
    const plainTitle = String(resolvedTitle || "")
      .replace(/[*_`~#>\[\]()]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const resolvedActionsLabel =
      actionsLabel || (plainTitle ? `${plainTitle} actions` : "Page actions");
    const resolvedBannerActionsLabel = plainTitle
      ? `${plainTitle} banner actions`
      : "Banner actions";

    const shouldParse = (section: string): boolean => {
      if (typeof parseMarkdown === "boolean") return parseMarkdown;
      if (Array.isArray(parseMarkdown)) {
        return (
          parseMarkdown.includes("*") ||
          parseMarkdown.includes(section) ||
          parseMarkdown.includes("label")
        );
      }
      const pm = String(parseMarkdown || "");
      return pm === "*" || pm.includes(section) || pm.includes("label");
    };

    const HeadingTag = `h${Math.min(6, Math.max(1, headingLevel))}` as
      | "h1"
      | "h2"
      | "h3"
      | "h4"
      | "h5"
      | "h6";

    const renderCrumb = (crumb: JsTitleBarCrumb) => {
      const dest = crumb.link || crumb.route;
      const inner = (
        <JsMarkdown
          parse={shouldParse("crumbs")}
          allowLinks={false}
          val={crumb.label}
        />
      );

      if (crumb.linkExt) {
        if (!isSafeUrl(crumb.linkExt)) {
          return <span className="js-title-bar__crumb-current">{inner}</span>;
        }
        return (
          <a
            className="js-title-bar__crumb-link"
            href={crumb.linkExt.trim()}
            target="_blank"
            rel="noopener noreferrer"
          >
            {inner}
          </a>
        );
      }

      if (dest) {
        const isUnsafeString = typeof dest === "string" && !isSafeUrl(dest);
        const isUnsafeObj =
          typeof dest === "object" &&
          dest !== null &&
          ((typeof dest.path === "string" && !isSafeUrl(dest.path)) ||
            (typeof dest.pathname === "string" && !isSafeUrl(dest.pathname)));

        if (isUnsafeString || isUnsafeObj) {
          return <span className="js-title-bar__crumb-current">{inner}</span>;
        }

        if (LinkComp) {
          return (
            <LinkComp
              to={dest}
              href={resolveHref(dest)}
              className="js-title-bar__crumb-link"
            >
              {inner}
            </LinkComp>
          );
        }

        const safeHref = resolveSafeHref(dest);
        if (!safeHref) {
          return <span className="js-title-bar__crumb-current">{inner}</span>;
        }
        return (
          <a className="js-title-bar__crumb-link" href={safeHref}>
            {inner}
          </a>
        );
      }

      return <span className="js-title-bar__crumb-current">{inner}</span>;
    };

    return (
      <header
        {...rest}
        ref={ref}
        className={[
          "js-title-bar",
          dark ? "js-title-bar--dark" : "",
          background ? "js-title-bar--bg" : "",
          hasDrop ? "js-title-bar--drop" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {crumbs && crumbs.length > 0 && (
          <nav className="js-title-bar__crumbs" aria-label="Breadcrumb">
            <ol className="js-title-bar__crumb-list">
              {crumbs.map((crumb, i) => (
                <li
                  key={crumb.id != null ? String(crumb.id) : String(i)}
                  className="js-title-bar__crumb"
                >
                  {i === crumbs.length - 1 ? (
                    <span
                      className="js-title-bar__crumb-current"
                      aria-current="page"
                    >
                      <JsMarkdown
                        parse={shouldParse("crumbs")}
                        val={crumb.label}
                      />
                    </span>
                  ) : (
                    renderCrumb(crumb)
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div
          className="js-title-bar__inner"
          style={background ? { background } : undefined}
        >
          <div className="js-title-bar__heading-wrap">
            {img && !hasDrop && (
              <span
                className={[
                  "js-title-bar__thumb",
                  resolvedSubTitle ? "js-title-bar__thumb--lg" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <img src={img} alt={imgAlt || ""} loading="lazy" />
              </span>
            )}

            {icon && !hasDrop && (
              <span
                className={[
                  "js-title-bar__icon",
                  resolvedSubTitle ? "js-title-bar__icon--lg" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {renderIconProp(icon)}
              </span>
            )}

            {hasDrop ? (
              <div className="js-title-bar__heading js-title-bar__heading--drop">
                <HeadingTag className="js-sr-only">
                  {plainTitle || resolvedTitle}
                </HeadingTag>
                <JsNavItem
                  theme={dark ? "headingdark" : "heading"}
                  dropTabs={dropTabs}
                  dropSize={dropSize}
                  dropTheme={dropTheme}
                  dropTabSelected={dropTabSelected}
                  parseMarkdown={parseMarkdown}
                  wrap={true}
                  linkComponent={linkComponentProp}
                  item={{
                    label: resolvedTitle,
                    icon: typeof icon === "string" ? icon : undefined,
                    subLabel: resolvedSubTitle,
                    items: drop,
                    img,
                    imgAlt,
                    actionIcon: "chevron-down",
                  }}
                  icon={typeof icon !== "string" ? icon : undefined}
                />
              </div>
            ) : (
              <HeadingTag className="js-title-bar__heading">
                <span className="js-title-bar__text">
                  <span className="js-title-bar__title">
                    <JsMarkdown
                      parse={shouldParse("title")}
                      val={resolvedTitle}
                    />
                  </span>
                  {resolvedSubTitle && (
                    <span className="js-title-bar__subtitle">
                      <JsMarkdown
                        parse={shouldParse("subTitle")}
                        val={resolvedSubTitle}
                      />
                    </span>
                  )}
                </span>
              </HeadingTag>
            )}
          </div>

          {(actions != null || (buttons && buttons.length > 0)) && (
            <div className="js-title-bar__actions">
              {actions != null ? (
                actions
              ) : (
                <JsPanelNav
                  ariaLabel={resolvedActionsLabel}
                  size={buttonSize}
                  items={buttons}
                  layout="rows"
                  parseMarkdown={parseMarkdown}
                  linkComponent={linkComponentProp}
                />
              )}
            </div>
          )}
        </div>

        {bannerLabel && (
          <div
            className={[
              "js-title-bar__banner",
              background ? "js-title-bar__banner--docked" : "",
              bannerBackgroundDark ? "js-title-bar__banner--dark" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={
              bannerBackground ? { background: bannerBackground } : undefined
            }
          >
            <div className="js-title-bar__banner-text">
              {renderIconProp(bannerIcon, {
                className: "js-title-bar__banner-icon",
              })}
              <span className="js-title-bar__banner-label">{bannerLabel}</span>
            </div>
            {bannerButtons && bannerButtons.length > 0 && (
              <JsPanelNav
                className="js-title-bar__banner-buttons"
                ariaLabel={resolvedBannerActionsLabel}
                items={bannerButtons}
                layout="rows"
                size="sm"
                parseMarkdown={parseMarkdown}
                linkComponent={linkComponentProp}
              />
            )}
          </div>
        )}

        {description && (
          <p className="js-title-bar__description">{description}</p>
        )}

        {children != null && (
          <div className="js-title-bar__extra">{children}</div>
        )}
      </header>
    );
  }
);
