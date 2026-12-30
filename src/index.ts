import "./styles/index.css";

// Foundation & Feedback (6)
export { JsIcon, type JsIconProps } from "./components/Icon";
export { JsMarkdown, type JsMarkdownProps } from "./components/Markdown";
export { JsAlert, type JsAlertProps } from "./components/Alert";
export { JsToast, type JsToastProps } from "./components/Toast";
export { JsModal, type JsModalProps } from "./components/Modal";
export { JsTabs, type JsTabsProps } from "./components/Tabs";

// Navigation & Menus (10)
export { JsNavItem, type JsNavItemProps } from "./components/NavItem";
export {
  JsNavItemActions,
  type JsNavItemActionsProps,
} from "./components/NavItem/NavItemActions";
export {
  JsNavItemIcon,
  type JsNavItemIconProps,
} from "./components/NavItem/NavItemIcon";
export {
  JsNavItemLabels,
  type JsNavItemLabelsProps,
} from "./components/NavItem/NavItemLabels";
export {
  JsNavItemNotify,
  type JsNavItemNotifyProps,
} from "./components/NavItem/NavItemNotify";
export {
  JsNavItemTags,
  type JsNavItemTagsProps,
} from "./components/NavItem/NavItemTags";
export {
  JsPanelNavItem,
  type JsPanelNavItemProps,
} from "./components/PanelNavItem";
export { JsBtnSplit, type JsBtnSplitProps } from "./components/BtnSplit";
export { JsNavList, type JsNavListProps } from "./components/NavList";
export {
  JsDrop,
  type JsDropProps,
  type JsDropTriggerProps,
} from "./components/Drop";

// Layout & Data Display (5)
export { JsPanel, type JsPanelProps } from "./components/Panel";
export {
  JsAccordion,
  type JsAccordionProps,
  type JsAccordionValue,
} from "./components/Accordion";
export { JsPanelNav, type JsPanelNavProps } from "./components/PanelNav";
export { JsTitleBar, type JsTitleBarProps } from "./components/TitleBar";
export { JsTable, type JsTableProps } from "./components/Table";

// Forms & Inputs (4)
export { JsInput, type JsInputProps } from "./components/Input";
export {
  JsInputCheckbox,
  type JsInputCheckboxProps,
  type JsCheckboxValue,
} from "./components/InputCheckbox";
export {
  JsInputRadio,
  type JsInputRadioProps,
  type JsRadioValue,
} from "./components/InputRadio";
export { JsForm, type JsFormProps } from "./components/Form";

// Contexts, Hooks & Imperative Helpers
export {
  JsProvider,
  useJsConfig,
  type JsProviderProps,
  type JsProviderValue,
} from "./context/JsProvider";
export {
  JsToastProvider,
  useToast,
  type JsToastProviderProps,
} from "./context/JsToastContext";
export {
  JsPanelScrollContext,
  useJsPanelRefreshScroll,
  type JsPanelRefreshScrollFn,
} from "./context/JsPanelScrollContext";
export {
  toast,
  createToastStore,
  type JsToastController,
  type JsToastStore,
} from "./utils/toastStore";
export { BUILTIN_ICONS, getBuiltinIconPath } from "./utils/icons";

// Shared Types
export type {
  JsAccordionChangeDetail,
  JsAccordionItem,
  JsAccordionToggleDetail,
  JsAccordionVariant,
  JsAlertRole,
  JsAlertType,
  JsAlertVariant,
  JsAriaLive,
  JsBtnSplitGrow,
  JsCheckboxLayout,
  JsCheckboxOption,
  JsChevronPosition,
  JsCompactSize,
  JsControlSize,
  JsDropPos,
  JsDropSize,
  JsFormActionRule,
  JsFormButtonsConfig,
  JsFormField,
  JsFormFieldChangeDetail,
  JsFormSchema,
  JsFormStatus,
  JsFormStep,
  JsFormSubmitEntry,
  JsFormValidationRule,
  JsHeadingLevel,
  JsIconProp,
  JsInputOption,
  JsLinkComponent,
  JsLinkComponentProps,
  JsModalSize,
  JsNavItemData,
  JsNavItemTheme,
  JsNotifyColor,
  JsPanelAs,
  JsPanelCaption,
  JsPanelFooter,
  JsPanelHeight,
  JsPanelNavConfig,
  JsPanelNavLayout,
  JsPanelNavMenuConfigItem,
  JsParseMarkdown,
  JsRadioOption,
  JsSize,
  JsTabChangeDetail,
  JsTabItem,
  JsTableCell,
  JsTableCellClickDetail,
  JsTableCellObject,
  JsTableRow,
  JsTabsAlign,
  JsTheme,
  JsTitleBarCrumb,
  JsToastItem,
  JsToastOptions,
  JsToastPosition,
} from "./types";
