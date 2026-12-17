export interface DayMeta {
    /** Short label shown as a corner badge on the day cell */
    badge?: string;
    /** Extra class on the day button */
    className?: string;
    /** Native title / tooltip on the day cell */
    title?: string;
}

export interface DatePickerLabels {
    placeholder?: string;
    /** Shown while editing (default hints at DD/MM/YYYY with auto slashes) */
    placeholderKeyboard?: string;
    today?: string;
    clear?: string;
    nextMonth?: string;
    prevMonth?: string;
    /** Accessible name for the calendar icon button */
    openCalendar?: string;
    chooseMonthYear?: string;
    /** Accessible name for the Gregorian month/year bar (defaults to `chooseMonthYear`) */
    chooseGregorianMonthYear?: string;
    calendarDialog?: string;
    dayGrid?: string;
    /** 12 Gregorian month names, January first */
    gregorianMonths?: string[];
    /** Full weekday names Sunday→Saturday for accessible column headers. Visual short letters stay the same. */
    weekdays?: string[];
    /** Separator between start and end in range display / keyboard mask. Default ` – ` */
    rangeSeparator?: string;
    /** Dual-range panel label for the start month (default `מ־`) */
    rangeFrom?: string;
    /** Dual-range panel label for the end month (default `עד־`) */
    rangeTo?: string;
}

export interface HebrewDatePickerProps {
    /** The name attribute for the input field */
    name: string;

    /** Applied to the focusable input for an external `<label htmlFor>`. Separate from `name`; not generated when omitted. */
    id?: string;

    /** When false, hide and disable the clear action. Default true. */
    allowClear?: boolean;

    /** The current value as ISO date string (YYYY-MM-DD) */
    value?: string;

    /** Initial value as ISO date string (YYYY-MM-DD) — uncontrolled mode */
    defaultValue?: string;

    /** Callback function called when date changes */
    onChange?: (event: { target: { name: string; value: string } }) => void;

    /** Whether the field is required */
    required?: boolean;

    /** Label text. Pass null to hide the built-in label (e.g. when a form already renders one). */
    label?: string | null;

    /** Whether the field is disabled and cannot open the calendar */
    disabled?: boolean;

    /** Override built-in UI strings. Unspecified keys keep the Hebrew defaults. */
    labels?: DatePickerLabels;

    /** Inclusive minimum selectable date as ISO YYYY-MM-DD */
    minDate?: string;

    /** Inclusive maximum selectable date as ISO YYYY-MM-DD */
    maxDate?: string;

    /** Return true to block a specific ISO date in the calendar */
    isDateDisabled?: (isoDate: string) => boolean;

    /** Mark specific ISO dates with badge / class / title */
    markedDates?: Record<string, DayMeta>;

    /** Dynamic per-day meta; merges with `markedDates` and wins on overlapping fields */
    getDayMeta?: (isoDate: string) => DayMeta | undefined;

    /** Whether to render the calendar popup using React Portal */
    usePortal?: boolean;

    /** Text direction for this picker only, not the whole page */
    dir?: 'rtl' | 'ltr';

    /** Extra class on the field wrapper */
    className?: string;

    /** Extra class on the calendar popup */
    popupClassName?: string;

    /** Show Gregorian day numbers and a Gregorian month/year bar. Off by default. */
    showGregorian?: boolean;

    /** Maps to `aria-invalid` on the focusable input (form error state). */
    ariaInvalid?: boolean;

    /** Maps to `aria-describedby` on the focusable input (e.g. error message id). */
    ariaDescribedBy?: string;
}

export type HebrewDateRangeValue = {
    start: string | null;
    end: string | null;
};

export interface HebrewDateRangePickerProps {
    name: string;
    id?: string;
    allowClear?: boolean;
    value?: HebrewDateRangeValue;
    defaultValue?: HebrewDateRangeValue;
    onChange?: (event: { target: { name: string; value: HebrewDateRangeValue } }) => void;
    required?: boolean;
    label?: string | null;
    disabled?: boolean;
    labels?: DatePickerLabels;
    minDate?: string;
    maxDate?: string;
    isDateDisabled?: (isoDate: string) => boolean;
    markedDates?: Record<string, DayMeta>;
    getDayMeta?: (isoDate: string) => DayMeta | undefined;
    usePortal?: boolean;
    dir?: 'rtl' | 'ltr';
    className?: string;
    popupClassName?: string;
    showGregorian?: boolean;
    /**
     * Number of month panels in the popup.
     * `2` = from/to side by side (default). `1` = single month.
     */
    calendars?: 1 | 2;
    /** Maps to `aria-invalid` on the focusable input (form error state). */
    ariaInvalid?: boolean;
    /** Maps to `aria-describedby` on the focusable input (e.g. error message id). */
    ariaDescribedBy?: string;
}

export interface CalendarPopupProps {
    /** Ref to the popup container */
    popupRef: React.RefObject<HTMLDivElement>;

    /** Position of the calendar popup */
    calendarPos: { top?: number | string; bottom?: number | string; left?: number | string; maxHeight?: number };

    popupClassName?: string;
    themeStyle?: React.CSSProperties;

    /** Currently displayed Hebrew date */
    currentHDate: any; // HDate from @hebcal/core

    /** Selected Hebrew date */
    selectedHDate: any; // HDate from @hebcal/core

    /** Callback function called when date changes */
    onChange?: (event: { target: { name: string; value: string } }) => void;

    /** Function to close the calendar */
    setShowCalendar: (show: boolean) => void;

    /** Function to update current displayed date */
    setCurrentHDate: (date: any) => void;

    /** Whether month/year picker is shown */
    showMonthYearPicker: boolean;

    /** Function to toggle month/year picker */
    setShowMonthYearPicker: (show: boolean | ((prev: boolean) => boolean)) => void;

    /** Direction of transition animation */
    transitionDirection: 'forward' | 'backward';

    /** Function to set transition direction */
    setTransitionDirection: (direction: 'forward' | 'backward') => void;

    /** The name attribute for the input field */
    name: string;

    /** When false, the clear button is not rendered. Default true. */
    allowClear?: boolean;

    /** Resolved UI strings */
    labels?: DatePickerLabels;

    minDate?: string;
    maxDate?: string;
    isDateDisabled?: (isoDate: string) => boolean;
    markedDates?: Record<string, DayMeta>;
    getDayMeta?: (isoDate: string) => DayMeta | undefined;
    selectionMode?: 'single' | 'range';
    rangeStart?: string | null;
    rangeEnd?: string | null;
    onRangeChange?: (event: { target: { name: string; value: HebrewDateRangeValue } }) => void;
    /** For range mode: 1 month or 2 months side by side. Default 1 on CalendarPopup. */
    calendars?: 1 | 2;
    showGregorian?: boolean;
    dir?: 'rtl' | 'ltr';

    /** Element to restore focus when the dialog closes */
    returnFocusRef?: React.RefObject<HTMLElement | null>;
}

declare const HebrewDatePicker: React.FC<HebrewDatePickerProps>;
declare const HebrewDateRangePicker: React.FC<HebrewDateRangePickerProps>;
declare const CalendarPopup: React.FC<CalendarPopupProps>;

export { CalendarPopup, HebrewDateRangePicker };
export default HebrewDatePicker;
