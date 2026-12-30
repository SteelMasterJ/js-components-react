import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { renderIconProp } from "./Icon";
import { JsMarkdown } from "./Markdown";
import { resolveHref, useJsConfig } from "../context/JsProvider";
import type {
  JsCompactSize,
  JsLinkComponent,
  JsParseMarkdown,
  JsTableCell,
  JsTableCellClickDetail,
  JsTableCellObject,
  JsTableRow,
} from "../types";
import "./Table.css";

export interface JsTableProps {
  caption?: string;
  ariaLabel?: string;
  rows?: JsTableRow[];
  parseMarkdown?: JsParseMarkdown;
  padding?: JsCompactSize;
  headerRowCount?: number;
  headerColCount?: number;
  colWidths?: string[];
  leftColSticky?: boolean;
  rightColSticky?: boolean;
  scroll?: boolean;
  striped?: boolean;
  hover?: boolean;
  hLines?: boolean;
  vLines?: boolean;
  dark?: boolean;
  wrapHeaders?: boolean;
  linkComponent?: JsLinkComponent;
  renderHeaderCell?: (ctx: {
    cell: JsTableCellObject;
    rowIndex: number;
    colIndex: number;
  }) => ReactNode;
  renderCell?: (ctx: {
    cell: JsTableCellObject;
    rowIndex: number;
    colIndex: number;
  }) => ReactNode;
  onCellClick?: (detail: JsTableCellClickDetail) => void;
  className?: string;
}

function normCell(cell: JsTableCell): JsTableCellObject {
  if (cell !== null && cell !== undefined && typeof cell === "object") {
    return cell;
  }
  return { label: cell ?? "" };
}

export function JsTable({
  caption = "",
  ariaLabel = "Data table",
  rows = [],
  parseMarkdown = "",
  padding = "md",
  headerRowCount = 1,
  headerColCount = 0,
  colWidths = [],
  leftColSticky = false,
  rightColSticky = false,
  scroll = true,
  striped = false,
  hover = false,
  hLines = true,
  vLines = false,
  dark = false,
  wrapHeaders = false,
  linkComponent: linkComponentProp,
  renderHeaderCell,
  renderCell,
  onCellClick,
  className = "",
}: JsTableProps) {
  const config = useJsConfig();
  const LinkComp = linkComponentProp ?? config.linkComponent;

  const headerRows = rows.slice(0, headerRowCount);
  const bodyRows = rows.slice(headerRowCount);

  const shouldParseLabel =
    typeof parseMarkdown === "boolean"
      ? parseMarkdown
      : String(parseMarkdown || "") === "*" ||
        String(parseMarkdown || "").includes("label");

  const cellClasses = (cell: JsTableCellObject) =>
    [
      "js-table__cell",
      `js-table__cell--size-${cell.size || "md"}`,
      `js-table__cell--align-${cell.align || "l"}`,
      cell.theme ? `js-table__cell--theme-${cell.theme}` : "",
      cell.wrap ? "js-table__cell--wrap" : "",
      cell.button || cell.onClick || cell.route || cell.link || cell.linkExt
        ? "js-table__cell--interactive"
        : "",
    ]
      .filter(Boolean)
      .join(" ");

  const handleCellClick = (
    event: ReactMouseEvent<HTMLElement>,
    cell: JsTableCellObject,
    rowIndex: number,
    colIndex: number
  ) => {
    if (typeof cell.onClick === "function") {
      cell.onClick(event, cell, rowIndex, colIndex);
    }
    if (cell.button || cell.onClick) {
      onCellClick?.({ event, cell, rowIndex, colIndex });
    }
  };

  const renderCellElement = (
    cell: JsTableCellObject,
    rowIndex: number,
    colIndex: number,
    isHeader: boolean
  ) => {
    const CustomComp = cell.component;
    if (CustomComp) {
      return (
        <div className={cellClasses(cell)}>
          <CustomComp {...(cell.props || {})} />
        </div>
      );
    }

    if (isHeader && renderHeaderCell) {
      return renderHeaderCell({ cell, rowIndex, colIndex });
    }
    if (!isHeader && renderCell) {
      return renderCell({ cell, rowIndex, colIndex });
    }

    const inner = isHeader ? (
      <>
        {cell.label != null && cell.label !== "" && (
          <JsMarkdown parse={shouldParseLabel} val={String(cell.label)} />
        )}
        {cell.icon &&
          renderIconProp(cell.icon, { color: cell.iconColor || "" })}
        {cell.auxText && <span className="js-table__aux">{cell.auxText}</span>}
      </>
    ) : (
      <>
        {cell.icon && (
          <span
            className={[
              "js-table__icon",
              cell.iconBG ? "js-table__icon--bg" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {renderIconProp(cell.icon, { color: cell.iconColor || "" })}
          </span>
        )}
        {cell.label != null && cell.label !== "" && (
          <JsMarkdown parse={shouldParseLabel} val={String(cell.label)} />
        )}
        {cell.auxText && <span className="js-table__aux">{cell.auxText}</span>}
      </>
    );

    const cls = cellClasses(cell);

    if (cell.button || cell.onClick) {
      return (
        <button
          type="button"
          className={cls}
          title={cell.tip || undefined}
          onClick={(e) => handleCellClick(e, cell, rowIndex, colIndex)}
        >
          {inner}
        </button>
      );
    }

    if (cell.linkExt) {
      return (
        <a
          className={cls}
          title={cell.tip || undefined}
          href={cell.linkExt}
          target="_blank"
          rel="noopener noreferrer"
        >
          {inner}
        </a>
      );
    }

    const internalDest = cell.route || cell.link;
    if (internalDest) {
      if (LinkComp) {
        return (
          <LinkComp
            to={internalDest}
            href={resolveHref(internalDest)}
            className={cls}
            title={cell.tip || undefined}
          >
            {inner}
          </LinkComp>
        );
      }
      return (
        <a
          className={cls}
          title={cell.tip || undefined}
          href={resolveHref(internalDest)}
        >
          {inner}
        </a>
      );
    }

    return (
      <span className={cls} title={cell.tip || undefined}>
        {inner}
      </span>
    );
  };

  return (
    <div
      className={[
        "js-table",
        `js-table--padding-${padding}`,
        striped ? "js-table--striped" : "",
        hover ? "js-table--hover" : "",
        scroll ? "js-table--scroll" : "",
        hLines ? "js-table--h-lines" : "",
        vLines ? "js-table--v-lines" : "",
        dark ? "js-table--dark" : "",
        wrapHeaders ? "js-table--wrap-headers" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role={scroll ? "region" : undefined}
      aria-label={scroll ? caption || ariaLabel : undefined}
      tabIndex={scroll ? 0 : undefined}
    >
      <table className="js-table__el">
        {caption && <caption className="js-table__caption">{caption}</caption>}

        {headerRows.length > 0 && (
          <thead>
            {headerRows.map((row, i) => (
              <tr key={i}>
                {row.map((rawCell, j) => {
                  const cell = normCell(rawCell);
                  return (
                    <th
                      key={j}
                      scope="col"
                      style={colWidths[j] ? { width: colWidths[j] } : undefined}
                      className={[
                        leftColSticky && j === 0 ? "js-table__sticky-left" : "",
                        rightColSticky && j === row.length - 1
                          ? "js-table__sticky-right"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      colSpan={cell.span || undefined}
                      rowSpan={cell.rowspan || undefined}
                    >
                      {renderCellElement(cell, i, j, true)}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
        )}

        <tbody>
          {bodyRows.map((row, i) => {
            const isRowActive =
              Array.isArray(row) &&
              row.some(
                (c) => c != null && typeof c === "object" && Boolean(c.rowActive)
              );

            return (
              <tr
                key={i}
                className={isRowActive ? "js-table__row--active" : undefined}
              >
                {row.map((rawCell, j) => {
                  const cell = normCell(rawCell);
                  const isRowHeader = j < headerColCount;
                  const CellTag = isRowHeader ? "th" : "td";

                  return (
                    <CellTag
                      key={j}
                      scope={isRowHeader ? "row" : undefined}
                      className={[
                        leftColSticky && j === 0 ? "js-table__sticky-left" : "",
                        rightColSticky && j === row.length - 1
                          ? "js-table__sticky-right"
                          : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      colSpan={cell.span || undefined}
                      rowSpan={cell.rowspan || undefined}
                    >
                      {renderCellElement(cell, i, j, false)}
                    </CellTag>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
