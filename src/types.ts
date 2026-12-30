import type {
  AnchorHTMLAttributes,
  ComponentType,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";

export type JsSize = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
export type JsControlSize = "xs" | "sm" | "md" | "lg" | "xl";
export type JsCompactSize = "sm" | "md" | "lg";
export type JsTheme = "light" | "dark";
export type JsAlertType = "info" | "success" | "warning" | "danger";
export type JsAlertVariant = "soft" | "solid" | "outline";
export type JsAlertRole = "" | "alert" | "status" | "note" | "region";
export type JsAriaLive = "" | "assertive" | "polite" | "off";
export type JsHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type JsDropSize = "auto" | "sm" | "md" | "lg" | "min";
export type JsDropPos = "bl" | "br" | "tl" | "tr" | "l" | "r";
export type JsNotifyColor =
  | "grey"
  | "gray"
  | "blue"
  | "green"
  | "red"
  | "orange"
  | "light"
  | "white";

export type JsNavItemTheme =
  | "light"
  | "light-text"
  | "lightblue"
  | "dark"
  | "dark-text"
  | "blue"
  | "blue-text"
  | "darkblue"
  | "darkblue-text"
  | "green"
  | "green-text"
  | "orange"
  | "orange-text"
  | "lightorange"
  | "purple"
  | "purple-text"
  | "heading"
  | "headingdark"
  | "light-xray"
  | "dark-xray";

export type JsToastPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left";

export type JsBtnSplitGrow =
  | "first"
  | "first-hover"
  | "first-hover-1"
  | "last"
  | "all"
  | "none";

export type JsPanelAs = "section" | "article" | "div" | "aside";
export type JsPanelHeight = "sm" | "md" | "lg" | "xl" | "auto";
export type JsAccordionVariant = "bordered" | "separated" | "flush";
export type JsChevronPosition = "right" | "left";
export type JsTabsAlign = "start" | "center" | "stretch";
export type JsModalSize = "sm" | "md" | "lg" | "full";
export type JsPanelNavLayout =
  | "cols-auto"
  | "cols-1"
  | "cols-2"
  | "cols-3"
  | "cols-4"
  | "cols-5"
  | "row"
  | "rows"
  | "rows-right"
  | "spaced"
  | "centered"
  | "space-first"
  | "space-last";

export type JsCheckboxLayout =
  | "cols-auto"
  | "cols-1"
  | "cols-2"
  | "cols-3"
  | "cols-4"
  | "cols-5"
  | "rows"
  | "spaced"
  | "centered";

export type JsParseMarkdown = boolean | string | string[];

export type JsIconProp = string | ReactNode;

export interface JsLinkComponentProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string | Record<string, unknown>;
  href?: string;
}

export type JsLinkComponent = ComponentType<JsLinkComponentProps>;

export interface JsNavItemData {
  id?: string | number;
  label?: string;
  subLabel?: string;
  icon?: JsIconProp;
  iconColor?: string;
  iconLabel?: string;
  img?: string;
  imgAlt?: string;
  imgSize?: "md" | "lg" | string;
  number?: number | string;
  numberSize?: "md" | "lg" | string;
  tags?: string | string[];
  tip?: string;
  tipPos?: "tr" | "tl" | "t" | "br" | "bl" | "b" | "l" | "r" | string;
  link?: string | Record<string, unknown>;
  route?: string | Record<string, unknown>;
  linkExt?: string;
  button?: boolean | "button" | "submit" | "reset";
  onClick?: (
    event: ReactMouseEvent<HTMLElement>,
    item: JsNavItemData
  ) => void;
  actionIcon?: string | boolean;
  actionIconColor?: string;
  wait?: boolean;
  check?: boolean;
  arrow?: boolean;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaPressed?: boolean;
  kabob?: boolean;
  active?: boolean;
  disabled?: boolean;
  block?: boolean;
  inset?: boolean;
  circle?: boolean;
  thumb?: boolean;
  pill?: boolean;
  dark?: boolean;
  wrap?: boolean;
  wrapLabel?: boolean;
  wrapSubLabel?: boolean;
  size?: JsSize;
  theme?: JsNavItemTheme;
  parseMarkdown?: JsParseMarkdown;
  dropRight?: boolean;
  dropPos?: JsDropPos;
  dropTabs?: boolean;
  dropTabSelected?: number;
  dropSize?: JsDropSize;
  dropTheme?: JsTheme;
  notifyCount?: number;
  notifyTip?: string;
  notifyLabel?: string;
  notifyIcon?: JsIconProp;
  notifyUnits?: string;
  notifyColor?: JsNotifyColor;
  dataTestId?: string;
  header?: boolean;
  divider?: boolean;
  split?: boolean;
  splitGrow?: JsBtnSplitGrow;
  grow?: JsBtnSplitGrow;
  spaced?: boolean;
  items?: JsNavItemData[];
  component?: ComponentType<Record<string, unknown>>;
  props?: Record<string, unknown>;
  badge?: string | number;
  selected?: boolean;
  config?: JsPanelNavConfig;
  [key: string]: unknown;
}

export interface JsTabItem {
  id?: string | number;
  label: string;
  icon?: JsIconProp;
  badge?: string | number;
  content?: string;
  disabled?: boolean;
  selected?: boolean;
  items?: JsNavItemData[];
  [key: string]: unknown;
}

export interface JsTabChangeDetail {
  item: JsTabItem;
  index: number;
  value: number | string;
}

export interface JsAccordionItem {
  id?: string | number;
  label: string;
  subLabel?: string;
  icon?: JsIconProp;
  badge?: string | number;
  content?: string;
  disabled?: boolean;
  open?: boolean;
  [key: string]: unknown;
}

export interface JsAccordionChangeDetail {
  value: string | number | Array<string | number> | null;
  openKeys: Array<string | number>;
}

export interface JsAccordionToggleDetail {
  item: JsAccordionItem;
  index: number;
  open: boolean;
  value: string | number | Array<string | number> | null;
}

export interface JsPanelCaption {
  label: string;
  link?: string | Record<string, unknown>;
  linkExt?: string;
  ext?: string;
  dark?: boolean;
}

export interface JsPanelFooter {
  label: string;
  icon?: JsIconProp;
  link?: string | Record<string, unknown>;
  linkExt?: string;
  ext?: string;
}

export interface JsPanelNavConfig {
  index: number;
  layout: JsPanelNavLayout;
  style: "" | "circle" | "thumb" | string;
}

export interface JsPanelNavMenuConfigItem {
  button: JsNavItemData;
  layout?: JsPanelNavLayout;
  style?: "" | "circle" | "thumb" | string;
}

export interface JsTitleBarCrumb {
  id?: string | number;
  label: string;
  link?: string | Record<string, unknown>;
  route?: string | Record<string, unknown>;
  linkExt?: string;
}

export interface JsTableCellObject {
  label?: string | number;
  icon?: JsIconProp;
  iconColor?: string;
  iconBG?: boolean;
  auxText?: string;
  tip?: string;
  size?: "sm" | "md" | "lg";
  align?: "l" | "c" | "cc" | "r" | "rc" | "rb";
  theme?:
    | "muted"
    | "grey"
    | "gray"
    | "blue"
    | "green"
    | "yellow"
    | "red"
    | string;
  wrap?: boolean;
  span?: number;
  rowspan?: number;
  rowActive?: boolean;
  button?: boolean;
  onClick?: (
    event: ReactMouseEvent<HTMLElement>,
    cell: JsTableCellObject,
    rowIndex: number,
    colIndex: number
  ) => void;
  link?: string | Record<string, unknown>;
  linkExt?: string;
  route?: string | Record<string, unknown>;
  component?: ComponentType<Record<string, unknown>>;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}

export type JsTableCell =
  | string
  | number
  | null
  | undefined
  | JsTableCellObject;
export type JsTableRow = JsTableCell[];

export interface JsTableCellClickDetail {
  event: ReactMouseEvent<HTMLElement>;
  cell: JsTableCellObject;
  rowIndex: number;
  colIndex: number;
}

export interface JsInputOption {
  id?: string | number;
  label: string;
  subLabel?: string;
  value?: string | number;
  disabled?: boolean;
  [key: string]: unknown;
}

export interface JsCheckboxOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface JsRadioOption {
  label: string;
  value: string | number | boolean;
  color?: string;
  img?: string;
  disabled?: boolean;
}

export interface JsFormStep {
  label?: string;
  subLabel?: string;
  icon?: JsIconProp;
  end?: number;
}

export interface JsFormValidationRule {
  min?: number;
  max?: number;
  pat?: string | RegExp;
  pattern?: string | RegExp;
  message?: string;
}

export interface JsFormActionRule {
  name: string;
  action: "show" | "hide";
  value: unknown;
}

export interface JsFormField {
  id?: string;
  name?: string;
  type?: string;
  label?: string;
  title?: string;
  message?: string;
  value?: unknown;
  header?: boolean;
  hide?: boolean;
  disabled?: boolean;
  optional?: boolean;
  invalid?: boolean;
  error?: string;
  hint?: string;
  tip?: string;
  placeholder?: string;
  labelTop?: boolean;
  labelPlaceholder?: boolean;
  icon?: JsIconProp;
  hideIcon?: boolean;
  dismissible?: boolean;
  alertType?: JsAlertType;
  status?: JsAlertType;
  variant?: JsAlertVariant;
  step?: string | number;
  rows?: number;
  span?: string;
  size?: JsControlSize;
  theme?: JsTheme;
  layout?: JsCheckboxLayout;
  dots?: boolean;
  items?: Array<JsInputOption | JsCheckboxOption | JsRadioOption>;
  parseMarkdown?: JsParseMarkdown;
  validation?: JsFormValidationRule[];
  validator?: (value: unknown, item: JsFormField) => string | void;
  actions?: JsFormActionRule[];
  component?: ComponentType<Record<string, unknown>>;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface JsFormButtonsConfig {
  items: JsNavItemData[];
  size?: JsSize;
  theme?: JsNavItemTheme;
  layout?: JsPanelNavLayout;
  [key: string]: unknown;
}

export interface JsFormSchema {
  steps?: JsFormStep[];
  items: JsFormField[];
  buttons?: JsFormButtonsConfig;
}

export interface JsFormStatus {
  type?: JsAlertType;
  variant?: JsAlertVariant;
  title?: string;
  message?: string;
  icon?: JsIconProp;
  dismissible?: boolean;
}

export interface JsFormSubmitEntry {
  name: string | undefined;
  value: unknown;
}

export interface JsFormFieldChangeDetail {
  index: number;
  name: string | undefined;
  value: unknown;
  item: JsFormField;
}

export interface JsToastItem {
  id: string;
  type?: JsAlertType;
  title?: string;
  message?: string;
  duration?: number | null;
  dismissible?: boolean;
  variant?: JsAlertVariant;
  theme?: JsTheme;
  icon?: JsIconProp;
  hideIcon?: boolean;
  actionLabel?: string;
  onAction?: ((item: JsToastItem) => void) | null;
  parseMarkdown?: JsParseMarkdown;
}

export type JsToastOptions = Partial<Omit<JsToastItem, "id">> & {
  id?: string;
};
