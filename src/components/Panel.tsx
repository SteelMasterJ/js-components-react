import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { JsIcon, renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { JsNavItem } from "./NavItem";
import { JsPanelScrollContext } from "../context/JsPanelScrollContext";
import {
  resolveHref,
  resolveSafeHref,
  useJsConfig,
} from "../context/JsProvider";
import { isSafeUrl, sanitizeCssUrl } from "../utils/sanitize";
import type {
  JsCompactSize,
  JsHeadingLevel,
  JsIconProp,
  JsLinkComponent,
  JsNavItemData,
  JsPanelAs,
  JsPanelCaption,
  JsPanelFooter,
  JsPanelHeight,
  JsParseMarkdown,
} from "../types";
import "./Panel.css";

function hasUnsafeLinkTarget(
  dest: string | Record<string, unknown> | undefined
): boolean {
  if (!dest) return false;
  if (typeof dest === "string") return !isSafeUrl(dest);
  if (typeof dest === "object") {
    if (typeof dest.path === "string" && !isSafeUrl(dest.path)) return true;
    if (typeof dest.pathname === "string" && !isSafeUrl(dest.pathname)) {
      return true;
    }
  }
  return false;
}

export interface JsPanelProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children"> {
  as?: JsPanelAs;
  headingLevel?: JsHeadingLevel;
  title?: string;
  titleTestId?: string;
  titleDark?: boolean;
  titleSize?: JsCompactSize;
  aboveNote?: string;
  banner?: string;
  bannerDark?: boolean;
  notify?: string;
  notifyDark?: boolean;
  footer?: JsPanelFooter | null;
  icon?: JsIconProp;
  img?: string;
  imgAlt?: string;
  titleBackgroundTransparent?: boolean;
  parseMarkdown?: JsParseMarkdown;
  height?: JsPanelHeight;
  scroll?: boolean;
  compact?: boolean;
  scrollbars?: boolean;
  scrollHint?: boolean;
  backgroundImage?: string;
  backgroundImagePadded?: boolean;
  backgroundImageCentered?: boolean;
  backgroundImageShadeTop?: boolean;
  backgroundImageZoom?: boolean;
  backgroundColor?: string;
  backgroundImageSize?: number | null;
  backgroundPositionLeft?: boolean;
  backgroundPositionRight?: boolean;
  primaryAction?: JsNavItemData | null;
  primaryActionHover?: boolean;
  primaryActionCoverLink?: boolean;
  caption?: JsPanelCaption | null;
  span?: string | number;
  above?: ReactNode;
  header?: ReactNode;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  subActions?: ReactNode;
  footerContent?: ReactNode;
  linkComponent?: JsLinkComponent;
  onActionClick?: (
    event: ReactMouseEvent<HTMLElement>,
    item: JsNavItemData
  ) => void;
  className?: string;
  children?: ReactNode;
}

export const JsPanel = forwardRef<HTMLElement, JsPanelProps>(function JsPanel(
  {
    as = "section",
    headingLevel = 2,
    title = "",
    titleTestId = "",
    titleDark = false,
    titleSize = "md",
    aboveNote = "",
    banner = "",
    bannerDark = false,
    notify = "",
    notifyDark = false,
    footer = null,
    icon = "",
    img = "",
    imgAlt,
    titleBackgroundTransparent = false,
    parseMarkdown = "",
    height = "md",
    scroll = true,
    compact = false,
    scrollbars = false,
    scrollHint = true,
    backgroundImage = "",
    backgroundImagePadded = false,
    backgroundImageCentered = false,
    backgroundImageShadeTop = false,
    backgroundImageZoom = false,
    backgroundColor = "",
    backgroundImageSize = null,
    backgroundPositionLeft = false,
    backgroundPositionRight = false,
    primaryAction = null,
    primaryActionHover = false,
    primaryActionCoverLink = false,
    caption = null,
    span = "1",
    above,
    header,
    headerLeft,
    headerRight,
    subActions,
    footerContent,
    linkComponent: linkComponentProp,
    onActionClick,
    className = "",
    style,
    id,
    children,
    ...rest
  },
  forwardedRef
) {
  const config = useJsConfig();
  const LinkComp = linkComponentProp ?? config.linkComponent;

  const reactId = useId();
  const panelId = id ?? `js-panel-${reactId}`;
  const titleId = `js-panel-title-${reactId}`;
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [scrollState, setScrollState] = useState({
    x: false,
    y: false,
    left: true,
    right: true,
    top: true,
    bottom: true,
  });

  const setScrollHints = useCallback(() => {
    const c = contentRef.current;
    if (!c) return;
    setScrollState({
      x: c.scrollWidth > c.clientWidth + 1,
      y: c.scrollHeight > c.clientHeight + 1,
      left: c.scrollLeft < 1,
      right: Math.abs(c.scrollWidth - c.clientWidth - c.scrollLeft) < 2,
      top: c.scrollTop < 1,
      bottom: Math.abs(c.scrollHeight - c.clientHeight - c.scrollTop) < 2,
    });
  }, []);

  useEffect(() => {
    if (!scrollHint) return;
    setScrollHints();

    const el = contentRef.current;
    if (typeof ResizeObserver !== "undefined" && el) {
      const ro = new ResizeObserver(() => setScrollHints());
      ro.observe(el);
      return () => ro.disconnect();
    }
    if (typeof window !== "undefined") {
      window.addEventListener("resize", setScrollHints, { passive: true });
      return () => window.removeEventListener("resize", setScrollHints);
    }
  }, [scrollHint, setScrollHints]);

  const nudgeScroll = (dir: "x" | "y", direction: 1 | -1) => {
    const c = contentRef.current;
    if (!c) return;
    if (dir === "x") c.scrollLeft += c.clientWidth * 0.8 * direction;
    if (dir === "y") c.scrollTop += c.clientHeight * 0.8 * direction;
  };

  const shouldParse = (section: string): boolean => {
    if (typeof parseMarkdown === "boolean") return parseMarkdown;
    const pm = String(parseMarkdown || "");
    return pm === "*" || pm.includes(section);
  };

  const hasTitleBar = Boolean(
    icon || img || title || headerLeft || headerRight || subActions
  );
  const resolvedImgAlt = typeof imgAlt === "string" ? imgAlt : "";
  const isCenteredAction = Boolean(
    primaryAction && (primaryAction.circle || primaryAction.pill)
  );
  const isScrollableContainer = Boolean(scroll && height !== "auto");

  const spanVal =
    span === "all"
      ? "1 / -1"
      : span && String(span) !== "1"
        ? `span ${span}`
        : undefined;

  const rootStyle: CSSProperties & { "--js-panel-span"?: string } = {
    ...style,
  };
  if (backgroundColor) rootStyle.backgroundColor = backgroundColor;
  if (spanVal) rootStyle["--js-panel-span"] = spanVal;

  const safeBgUrl = sanitizeCssUrl(backgroundImage);
  const bgImageStyle: CSSProperties = {
    ...(safeBgUrl ? { backgroundImage: safeBgUrl } : undefined),
    ...(backgroundImageSize
      ? { backgroundSize: `${backgroundImageSize}px` }
      : undefined),
  };

  const showScrollDown =
    scrollHint && scroll && !scrollState.bottom && scrollState.y;
  const showScrollUp =
    scrollHint && scroll && !scrollState.top && scrollState.y;
  const showScrollLeft =
    scrollHint && scroll && !scrollState.left && scrollState.x;
  const showScrollRight =
    scrollHint && scroll && !scrollState.right && scrollState.x;

  const captionIsExternal = Boolean(
    caption && (caption.ext === "_blank" || caption.linkExt)
  );
  const footerIsExternal = Boolean(
    footer && (footer.ext === "_blank" || footer.linkExt)
  );

  const RootTag = as as "section";
  const HeadingTag = `h${Math.min(6, Math.max(1, headingLevel))}` as
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6";

  const renderPrimaryAction = () => {
    if (!primaryAction) return null;
    return (
      <JsNavItem
        className={[
          "js-panel__action",
          isCenteredAction ? "js-panel__action--centered" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        size={primaryAction.size || (isCenteredAction ? "md" : "lg")}
        circle={Boolean(primaryAction.circle)}
        theme={
          primaryAction.theme ||
          (primaryAction.dark || primaryAction.circle
            ? "dark-xray"
            : "light-xray")
        }
        item={primaryAction}
        linkComponent={linkComponentProp}
        onClick={(event, item) => onActionClick?.(event, item)}
      />
    );
  };

  const renderCaption = () => {
    if (!caption) return null;
    const captionClasses = [
      "js-panel__caption",
      caption.dark ? "js-panel__caption--dark" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const safeExt =
      caption.linkExt && isSafeUrl(caption.linkExt)
        ? caption.linkExt.trim()
        : null;
    const hasLink = Boolean(caption.link || caption.linkExt);
    const unsafeInternal = hasUnsafeLinkTarget(caption.link);
    const safeInternal =
      !unsafeInternal && caption.link ? resolveSafeHref(caption.link) : null;
    const isInteractive = Boolean(
      safeExt ||
        safeInternal ||
        (!unsafeInternal &&
          caption.link &&
          typeof caption.link === "object" &&
          LinkComp)
    );

    const inner = (
      <span className="js-panel__caption-text">
        <JsMarkdown
          parse={shouldParse("caption")}
          allowLinks={!isInteractive}
          val={caption.label}
        />
      </span>
    );

    if (!hasLink || !isInteractive) {
      return <div className={captionClasses}>{inner}</div>;
    }

    if (caption.link && !caption.linkExt && LinkComp) {
      return (
        <LinkComp
          to={caption.link}
          href={resolveHref(caption.link)}
          className={captionClasses}
        >
          {inner}
        </LinkComp>
      );
    }

    return (
      <a
        href={safeExt || safeInternal || "#"}
        target={captionIsExternal ? "_blank" : undefined}
        rel={captionIsExternal ? "noopener noreferrer" : undefined}
        className={captionClasses}
      >
        {inner}
      </a>
    );
  };

  const renderFooterLink = () => {
    if (!footer) return null;
    const safeExt =
      footer.linkExt && isSafeUrl(footer.linkExt)
        ? footer.linkExt.trim()
        : null;
    const unsafeInternal = hasUnsafeLinkTarget(footer.link);
    const safeInternal =
      !unsafeInternal && footer.link ? resolveSafeHref(footer.link) : null;
    const isInteractive = Boolean(
      safeExt ||
        safeInternal ||
        (!unsafeInternal &&
          footer.link &&
          typeof footer.link === "object" &&
          LinkComp)
    );

    const inner = (
      <>
        {renderIconProp(footer.icon)}
        <JsMarkdown
          parse={shouldParse("footer")}
          allowLinks={!isInteractive}
          val={footer.label}
        />
      </>
    );

    if (isInteractive && footer.link && !footer.linkExt && LinkComp) {
      return (
        <LinkComp
          to={footer.link}
          href={resolveHref(footer.link)}
          className="js-panel__footer-link"
        >
          {inner}
        </LinkComp>
      );
    }

    if (isInteractive && (safeExt || safeInternal)) {
      return (
        <a
          href={safeExt || safeInternal || "#"}
          target={footerIsExternal ? "_blank" : undefined}
          rel={footerIsExternal ? "noopener noreferrer" : undefined}
          className="js-panel__footer-link"
        >
          {inner}
        </a>
      );
    }

    return <span className="js-panel__footer-text">{inner}</span>;
  };

  const rootAriaLabelledBy =
    rest["aria-labelledby"] ?? (as !== "div" && title ? titleId : undefined);

  return (
    <JsPanelScrollContext.Provider value={setScrollHints}>
      <RootTag
        {...rest}
        ref={forwardedRef}
        id={panelId}
        aria-labelledby={rootAriaLabelledBy}
        className={[
          "js-panel",
          primaryActionCoverLink ? "js-panel--cover-link" : "",
          primaryActionHover ? "js-panel--hover" : "",
          compact ? "js-panel--compact" : "",
          safeBgUrl ? "js-panel--has-bg" : "",
          isCenteredAction ? "js-panel--centered-action" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={rootStyle}
      >
        {(aboveNote || above != null) && (
          <div
            className="js-panel__above"
            style={
              backgroundColor ? { borderColor: backgroundColor } : undefined
            }
          >
            {above != null ? (
              above
            ) : (
              <JsMarkdown
                className="js-panel__note"
                parse={shouldParse("title")}
                val={aboveNote}
              />
            )}
          </div>
        )}

        {safeBgUrl && (
          <div className="js-panel__bg" aria-hidden="true">
            <div
              className={[
                "js-panel__bg-img",
                backgroundImagePadded ? "js-panel__bg-img--padded" : "",
                backgroundImageZoom ? "js-panel__bg-img--zoom" : "",
                backgroundImageCentered ? "js-panel__bg-img--centered" : "",
                backgroundImageShadeTop ? "js-panel__bg-img--shade-top" : "",
                backgroundPositionLeft ? "js-panel__bg-img--left" : "",
                backgroundPositionRight ? "js-panel__bg-img--right" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={bgImageStyle}
            />
          </div>
        )}

        {header != null && (
          <div className="js-panel__custom-header">{header}</div>
        )}

        {hasTitleBar && (
          <header
            className={[
              "js-panel__title",
              `js-panel__title--${titleSize}`,
              titleDark ? "js-panel__title--dark" : "",
              titleBackgroundTransparent ? "js-panel__title--transparent" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {(icon || img || title) && (
              <div className="js-panel__heading-group">
                {icon && (
                  <span className="js-panel__icon">{renderIconProp(icon)}</span>
                )}
                {img && (
                  <span className="js-panel__thumb">
                    <img src={img} alt={resolvedImgAlt} loading="lazy" />
                  </span>
                )}
                {title && (
                  <HeadingTag
                    id={titleId}
                    className="js-panel__heading"
                    data-test-id={titleTestId || undefined}
                  >
                    <JsMarkdown parse={shouldParse("title")} val={title} />
                  </HeadingTag>
                )}
              </div>
            )}

            {headerLeft != null && (
              <div className="js-panel__header-left">{headerLeft}</div>
            )}
            {headerRight != null && (
              <div className="js-panel__header-right">{headerRight}</div>
            )}
            {subActions != null && (
              <div className="js-panel__sub-actions">{subActions}</div>
            )}
          </header>
        )}

        {(banner || notify) && (
          <div className="js-panel__above-text">
            {banner && (
              <div
                className={[
                  "js-panel__banner",
                  bannerDark ? "js-panel__banner--dark" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <JsMarkdown parse={shouldParse("banner")} val={banner} />
              </div>
            )}
            {notify && (
              <div
                className={[
                  "js-panel__notify",
                  notifyDark ? "js-panel__notify--dark" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span>{notify}</span>
                <JsIcon name="bell" />
              </div>
            )}
          </div>
        )}

        <div className="js-panel__content-wrap">
          <div
            ref={contentRef}
            tabIndex={isScrollableContainer ? 0 : undefined}
            role={isScrollableContainer ? "region" : undefined}
            aria-label={
              isScrollableContainer
                ? title
                  ? `${title} content`
                  : "Scrollable panel content"
                : undefined
            }
            className={[
              "js-panel__content",
              `js-panel__content--${height}`,
              scroll === false ? "js-panel__content--no-scroll" : "",
              !scrollbars ? "js-panel__content--hide-scrollbars" : "",
              scrollState.y ? "js-panel__content--scroll-y" : "",
              scrollState.x ? "js-panel__content--scroll-x" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onScroll={setScrollHints}
          >
            {children}
          </div>

          {isCenteredAction && renderPrimaryAction()}

          {showScrollUp && (
            <button
              type="button"
              className="js-panel__scroll-btn js-panel__scroll-btn--up"
              aria-label="Scroll content up"
              onClick={() => nudgeScroll("y", -1)}
            >
              <JsIcon name="chevron-up" />
            </button>
          )}
          {showScrollDown && (
            <button
              type="button"
              className="js-panel__scroll-btn js-panel__scroll-btn--down"
              aria-label="Scroll content down"
              onClick={() => nudgeScroll("y", 1)}
            >
              <JsIcon name="chevron-down" />
            </button>
          )}
          {showScrollLeft && (
            <button
              type="button"
              className="js-panel__scroll-btn js-panel__scroll-btn--left"
              aria-label="Scroll content left"
              onClick={() => nudgeScroll("x", -1)}
            >
              <JsIcon name="chevron-left" />
            </button>
          )}
          {showScrollRight && (
            <button
              type="button"
              className="js-panel__scroll-btn js-panel__scroll-btn--right"
              aria-label="Scroll content right"
              onClick={() => nudgeScroll("x", 1)}
            >
              <JsIcon name="chevron-right" />
            </button>
          )}
        </div>

        {!isCenteredAction && renderPrimaryAction()}
        {renderCaption()}

        {(footer || footerContent != null) && (
          <footer className="js-panel__footer">
            {footerContent != null ? footerContent : renderFooterLink()}
          </footer>
        )}
      </RootTag>
    </JsPanelScrollContext.Provider>
  );
});
