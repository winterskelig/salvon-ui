import type {
  AccordionHeaderProps,
  AccordionItemProps,
  AccordionPanelProps,
  AccordionRootProps,
  AccordionTriggerProps,
} from '../components/accordion'
import type { AvatarFallbackProps, AvatarImageProps, AvatarRootProps } from '../components/avatar'
import type { ButtonProps } from '../components/button'
import type { CardContentProps, CardFooterProps, CardHeaderProps, CardRootProps } from '../components/card'
import type { CheckboxIndicatorProps, CheckboxRootProps } from '../components/checkbox'
import type { CheckboxGroupProps } from '../components/checkbox-group'
import type { ChipLabelProps, ChipRemoveProps, ChipRootProps } from '../components/chip'
import type { InputProps } from '../components/input'
import type {
  InputNumberDecrementProps,
  InputNumberIncrementProps,
  InputNumberInputProps,
  InputNumberRootProps,
} from '../components/input-number'
import type {
  MeterIndicatorProps,
  MeterLabelProps,
  MeterRootProps,
  MeterTrackProps,
  MeterValueProps,
} from '../components/meter'
import type { PinPadInputProps, PinPadRootProps } from '../components/pin-pad'
import type {
  PopoverCloseProps,
  PopoverPopupProps,
  PopoverRootProps,
  PopoverTriggerProps,
} from '../components/popover'
import type {
  ProgressIndicatorProps,
  ProgressLabelProps,
  ProgressRootProps,
  ProgressTrackProps,
  ProgressValueProps,
} from '../components/progress'
import type { RadioIndicatorProps, RadioRootProps } from '../components/radio'
import type { RadioGroupProps } from '../components/radio-group'
import type {
  SliderIndicatorProps,
  SliderRootProps,
  SliderThumbProps,
  SliderTrackProps,
  SliderValueProps,
} from '../components/slider'
import type { SwitchRootProps, SwitchThumbProps } from '../components/switch'
import type {
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableEmptyProps,
  TableFooterProps,
  TableHeadProps,
  TableHeaderCellProps,
  TableLoadingProps,
  TableRootProps,
  TableRowProps,
  TableSortTriggerProps,
} from '../components/table'
import type { TabsListProps, TabsPanelProps, TabsRootProps, TabsTabProps } from '../components/tabs'
import type {
  ToastActionProps,
  ToastCloseProps,
  ToastDescriptionProps,
  ToasterProps,
  ToastIconProps,
  ToastProgressProps,
  ToastRootProps,
  ToastTitleProps,
} from '../components/toast'
import type { ToggleProps } from '../components/toggle'
import type { ToggleGroupProps } from '../components/toggle-group'
import type { TooltipPopupProps, TooltipRootProps, TooltipTriggerProps } from '../components/tooltip'
import type {
  CalendarApplyProps,
  CalendarClearProps,
  CalendarDayGridProps,
  CalendarDayProps,
  CalendarHeaderProps,
  CalendarMonthGridProps,
  CalendarMonthProps,
  CalendarNextButtonProps,
  CalendarPrevButtonProps,
  CalendarQuickActionProps,
  CalendarRootProps,
  CalendarSummaryProps,
  CalendarTimeColumnInputProps,
  CalendarTimeColumnProps,
  CalendarTimeDecrementProps,
  CalendarTimeIncrementProps,
  CalendarTimeInputProps,
  CalendarTimeMeridiemProps,
  CalendarTimeProps,
  CalendarViewButtonProps,
  CalendarWeekdayProps,
  CalendarYearGridProps,
  CalendarYearProps,
  PickerInputCalendarProps,
  PickerInputClearProps,
  PickerInputInputProps,
  PickerInputPopupProps,
  PickerInputRootProps,
  PickerInputTriggerProps,
  RangeCalendarPanelProps,
  RangeCalendarPanelsProps,
  RangeCalendarPresetProps,
  RangeCalendarRootProps,
  RangePickerInputCalendarProps,
  RangePickerInputClearProps,
  RangePickerInputInputProps,
  RangePickerInputPopupProps,
  RangePickerInputRootProps,
  RangePickerInputTriggerProps,
} from '../components/picker'
import type { ContextMenuRootProps, ContextMenuTriggerProps } from '../components/context-menu'
import type {
  DrawerBackdropProps,
  DrawerCloseProps,
  DrawerDescriptionProps,
  DrawerPopupProps,
  DrawerRootProps,
  DrawerTitleProps,
  DrawerTriggerProps,
} from '../components/drawer'
import type {
  MenuCheckboxItemProps,
  MenuGroupLabelProps,
  MenuGroupProps,
  MenuItemProps,
  MenuPopupProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuRootProps,
  MenuSeparatorProps,
  MenuTriggerProps,
} from '../components/menu'
import type {
  ModalBackdropProps,
  ModalCloseProps,
  ModalDescriptionProps,
  ModalPopupProps,
  ModalRootProps,
  ModalTitleProps,
  ModalTriggerProps,
} from '../components/modal'
import type {
  OmniSearchBackdropProps,
  OmniSearchCloseProps,
  OmniSearchEmptyProps,
  OmniSearchFooterProps,
  OmniSearchGroupLabelProps,
  OmniSearchGroupProps,
  OmniSearchInputProps,
  OmniSearchItemProps,
  OmniSearchKbdProps,
  OmniSearchListProps,
  OmniSearchLoadingProps,
  OmniSearchPopupProps,
  OmniSearchRootProps,
  OmniSearchShortcutProps,
  OmniSearchTriggerProps,
} from '../components/omni-search'
import type {
  SelectClearProps,
  SelectControlProps,
  SelectEmptyProps,
  SelectInputProps,
  SelectListProps,
  SelectLoadingProps,
  SelectOptionProps,
  SelectPopupProps,
  SelectRootProps,
  SelectTagProps,
  SelectTagsProps,
  SelectTriggerProps,
} from '../components/select'

// M maps slot name -> props of the part rendered in that slot
export type ComponentTheme<M extends { root: object }> = {
  defaultProps?: Partial<M['root']>
  slotProps?: { [K in Exclude<keyof M, 'root'>]?: Partial<M[K]> }
  styles?: { [K in keyof M]?: M[K] extends { ex?: infer E } ? E : never }
}

export interface ThemeComponents {
  Calendar?: ComponentTheme<{
    root: CalendarRootProps
    header: CalendarHeaderProps
    prevButton: CalendarPrevButtonProps
    nextButton: CalendarNextButtonProps
    viewButton: CalendarViewButtonProps
    dayGrid: CalendarDayGridProps
    weekday: CalendarWeekdayProps
    day: CalendarDayProps
    monthGrid: CalendarMonthGridProps
    month: CalendarMonthProps
    yearGrid: CalendarYearGridProps
    year: CalendarYearProps
    time: CalendarTimeProps
    timeInput: CalendarTimeInputProps
    timeMeridiem: CalendarTimeMeridiemProps
    timeColumn: CalendarTimeColumnProps
    timeColumnInput: CalendarTimeColumnInputProps
    timeIncrement: CalendarTimeIncrementProps
    timeDecrement: CalendarTimeDecrementProps
    summary: CalendarSummaryProps
    quickAction: CalendarQuickActionProps
    clear: CalendarClearProps
    apply: CalendarApplyProps
  }>
  ContextMenu?: ComponentTheme<{
    root: ContextMenuRootProps
    trigger: ContextMenuTriggerProps
  }>
  Drawer?: ComponentTheme<{
    root: DrawerRootProps
    trigger: DrawerTriggerProps
    backdrop: DrawerBackdropProps
    popup: DrawerPopupProps
    title: DrawerTitleProps
    description: DrawerDescriptionProps
    close: DrawerCloseProps
  }>
  Menu?: ComponentTheme<{
    root: MenuRootProps
    trigger: MenuTriggerProps
    popup: MenuPopupProps
    item: MenuItemProps
    group: MenuGroupProps
    groupLabel: MenuGroupLabelProps
    separator: MenuSeparatorProps
    checkboxItem: MenuCheckboxItemProps
    radioGroup: MenuRadioGroupProps
    radioItem: MenuRadioItemProps
  }>
  Modal?: ComponentTheme<{
    root: ModalRootProps
    trigger: ModalTriggerProps
    backdrop: ModalBackdropProps
    popup: ModalPopupProps
    title: ModalTitleProps
    description: ModalDescriptionProps
    close: ModalCloseProps
  }>
  OmniSearch?: ComponentTheme<{
    root: OmniSearchRootProps
    trigger: OmniSearchTriggerProps
    backdrop: OmniSearchBackdropProps
    popup: OmniSearchPopupProps
    input: OmniSearchInputProps
    close: OmniSearchCloseProps
    loading: OmniSearchLoadingProps
    list: OmniSearchListProps
    group: OmniSearchGroupProps
    groupLabel: OmniSearchGroupLabelProps
    item: OmniSearchItemProps
    shortcut: OmniSearchShortcutProps
    kbd: OmniSearchKbdProps
    empty: OmniSearchEmptyProps
    footer: OmniSearchFooterProps
  }>
  PickerInput?: ComponentTheme<{
    root: PickerInputRootProps
    input: PickerInputInputProps
    clear: PickerInputClearProps
    trigger: PickerInputTriggerProps
    popup: PickerInputPopupProps
    calendar: PickerInputCalendarProps
  }>
  RangeCalendar?: ComponentTheme<{
    root: RangeCalendarRootProps
    panels: RangeCalendarPanelsProps
    panel: RangeCalendarPanelProps
    preset: RangeCalendarPresetProps
  }>
  RangePickerInput?: ComponentTheme<{
    root: RangePickerInputRootProps
    input: RangePickerInputInputProps
    clear: RangePickerInputClearProps
    trigger: RangePickerInputTriggerProps
    popup: RangePickerInputPopupProps
    calendar: RangePickerInputCalendarProps
  }>
  Select?: ComponentTheme<{
    root: SelectRootProps
    control: SelectControlProps
    tags: SelectTagsProps
    tag: SelectTagProps
    input: SelectInputProps
    clear: SelectClearProps
    trigger: SelectTriggerProps
    popup: SelectPopupProps
    list: SelectListProps
    option: SelectOptionProps
    loading: SelectLoadingProps
    empty: SelectEmptyProps
  }>
  Accordion?: ComponentTheme<{
    root: AccordionRootProps
    item: AccordionItemProps
    header: AccordionHeaderProps
    trigger: AccordionTriggerProps
    panel: AccordionPanelProps
  }>
  Avatar?: ComponentTheme<{ root: AvatarRootProps; image: AvatarImageProps; fallback: AvatarFallbackProps }>
  Button?: ComponentTheme<{ root: ButtonProps }>
  Card?: ComponentTheme<{
    root: CardRootProps
    header: CardHeaderProps
    content: CardContentProps
    footer: CardFooterProps
  }>
  Checkbox?: ComponentTheme<{ root: CheckboxRootProps; indicator: CheckboxIndicatorProps }>
  CheckboxGroup?: ComponentTheme<{ root: CheckboxGroupProps }>
  Chip?: ComponentTheme<{ root: ChipRootProps; label: ChipLabelProps; remove: ChipRemoveProps }>
  Input?: ComponentTheme<{ root: InputProps }>
  InputNumber?: ComponentTheme<{
    root: InputNumberRootProps
    input: InputNumberInputProps
    increment: InputNumberIncrementProps
    decrement: InputNumberDecrementProps
  }>
  Meter?: ComponentTheme<{
    root: MeterRootProps
    track: MeterTrackProps
    indicator: MeterIndicatorProps
    label: MeterLabelProps
    value: MeterValueProps
  }>
  PinPad?: ComponentTheme<{ root: PinPadRootProps; input: PinPadInputProps }>
  Popover?: ComponentTheme<{
    root: PopoverRootProps
    trigger: PopoverTriggerProps
    popup: PopoverPopupProps
    close: PopoverCloseProps
  }>
  Progress?: ComponentTheme<{
    root: ProgressRootProps
    track: ProgressTrackProps
    indicator: ProgressIndicatorProps
    label: ProgressLabelProps
    value: ProgressValueProps
  }>
  Radio?: ComponentTheme<{ root: RadioRootProps; indicator: RadioIndicatorProps }>
  RadioGroup?: ComponentTheme<{ root: RadioGroupProps }>
  Slider?: ComponentTheme<{
    root: SliderRootProps
    track: SliderTrackProps
    indicator: SliderIndicatorProps
    thumb: SliderThumbProps
    value: SliderValueProps
  }>
  Switch?: ComponentTheme<{ root: SwitchRootProps; thumb: SwitchThumbProps }>
  Table?: ComponentTheme<{
    root: TableRootProps
    caption: TableCaptionProps
    head: TableHeadProps
    body: TableBodyProps
    footer: TableFooterProps
    row: TableRowProps
    headerCell: TableHeaderCellProps
    sortTrigger: TableSortTriggerProps
    cell: TableCellProps
    empty: TableEmptyProps
    loading: TableLoadingProps
  }>
  Tabs?: ComponentTheme<{ root: TabsRootProps; list: TabsListProps; tab: TabsTabProps; panel: TabsPanelProps }>
  Toast?: ComponentTheme<{
    root: ToastRootProps
    title: ToastTitleProps
    description: ToastDescriptionProps
    icon: ToastIconProps
    close: ToastCloseProps
    action: ToastActionProps
    progress: ToastProgressProps
    toaster: ToasterProps
  }>
  Toggle?: ComponentTheme<{ root: ToggleProps }>
  ToggleGroup?: ComponentTheme<{ root: ToggleGroupProps }>
  Tooltip?: ComponentTheme<{ root: TooltipRootProps; trigger: TooltipTriggerProps; popup: TooltipPopupProps }>
}
