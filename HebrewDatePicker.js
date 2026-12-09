import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { IoCalendarOutline } from "react-icons/io5";
import { HDate } from "@hebcal/core";
import './HebrewDatePicker.css';
import CalendarPopup from "./CalendarPopup";
import { isIsoDisabled, isoToLocalDate } from "./dateUtils";
import {
  canAppendDateDigit,
  extractDateDigits,
  formatDdMmYyyyInput,
  getMaskGhostSuffix,
  isoToDraftDigits,
  normalizeDateDigits,
  parseDigitsToIso,
  parseTypedGregorianDate,
} from "./dateInputMask";

const DEFAULT_LABELS = {
  placeholder: "בחר תאריך עברי",
  placeholderKeyboard: "DD/MM/YYYY",
  today: "היום",
  clear: "נקה",
  nextMonth: "חודש הבא",
  prevMonth: "חודש קודם",
  openCalendar: "פתיחת לוח שנה",
  chooseMonthYear: "בחירת חודש ושנה",
  chooseGregorianMonthYear: "בחירת חודש ושנה לועזיים",
  calendarDialog: "בחירת תאריך עברי",
  dayGrid: "ימי החודש",
};

const THEME_VARS = [
  "--rhdp-primary",
  "--rhdp-on-primary",
  "--rhdp-surface",
  "--rhdp-text",
  "--rhdp-muted",
  "--rhdp-border",
  "--rhdp-day-border",
  "--rhdp-divider",
  "--rhdp-disabled-bg",
  "--rhdp-disabled-text",
  "--rhdp-font",
  "--rhdp-shadow",
  "--rhdp-radius",
  "--rhdp-gregorian",
  "--rhdp-gregorian-bar",
];

const POPUP_WIDTH = 272;
const GREGORIAN_POPUP_WIDTH = 280;
const POPUP_GAP = 8;
const VIEWPORT_MARGIN = 8;
const MAX_POPUP_HEIGHT = 520;
const FALLBACK_POPUP_HEIGHT = 360;

const readThemeVars = (element) => {
  if (!element) return {};
  const computed = getComputedStyle(element);
  const style = {};
  THEME_VARS.forEach((name) => {
    const value = computed.getPropertyValue(name).trim();
    if (value) style[name] = value;
  });
  return style;
};

const measureNaturalHeight = (popupEl) => {
  if (!popupEl) return FALLBACK_POPUP_HEIGHT;
  const body = popupEl.querySelector(".rhdp-calendar-body");
  const header = popupEl.querySelector(".rhdp-popup-header");
  const footer = popupEl.querySelector(".rhdp-footer-actions");
  if (!body) return popupEl.scrollHeight || FALLBACK_POPUP_HEIGHT;
  const styles = getComputedStyle(popupEl);
  const pad = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
  return (header?.offsetHeight || 0) + body.scrollHeight + (footer?.offsetHeight || 0) + pad;
};

const computeCalendarPosition = (inputEl, popupEl, usePortal, popupWidth = POPUP_WIDTH) => {
  const rect = inputEl.getBoundingClientRect();
  const naturalHeight = measureNaturalHeight(popupEl);
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const openAbove = spaceBelow < naturalHeight + POPUP_GAP && spaceAbove > spaceBelow;
  const available = (openAbove ? spaceAbove : spaceBelow) - POPUP_GAP - VIEWPORT_MARGIN;
  const maxHeight = Math.max(0, Math.min(MAX_POPUP_HEIGHT, available));

  if (!usePortal) {
    return {
      top: openAbove ? "auto" : `calc(100% + ${POPUP_GAP}px)`,
      bottom: openAbove ? `calc(100% + ${POPUP_GAP}px)` : "auto",
      left: 0,
      maxHeight,
    };
  }

  const visualHeight = Math.min(popupEl?.offsetHeight || naturalHeight, maxHeight || naturalHeight);
  let left = rect.left + window.scrollX + (rect.width - popupWidth) / 2;
  const minLeft = window.scrollX + 10;
  const maxLeft = window.scrollX + window.innerWidth - popupWidth - 10;
  left = Math.max(minLeft, Math.min(left, maxLeft));

  return {
    top: openAbove
      ? rect.top + window.scrollY - visualHeight - POPUP_GAP
      : rect.bottom + window.scrollY + POPUP_GAP,
    bottom: "auto",
    left,
    maxHeight,
  };
};

const HebrewDatePicker = ({
  name,
  id,
  value,
  defaultValue,
  onChange,
  required,
  label,
  usePortal = false,
  dir = "rtl",
  disabled = false,
  labels,
  minDate,
  maxDate,
  isDateDisabled,
  className,
  popupClassName,
  showGregorian = false,
  allowClear = true,
}) => {
  const resolvedLabel = label === undefined ? "בחר תאריך" : label;
  const showLabel = typeof resolvedLabel === "string";
  const inputId = id ?? name;
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  // Support both controlled and uncontrolled modes
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue || '');
  const currentValue = isControlled ? value : internalValue;

  const showDate = isoToLocalDate(currentValue) ?? new Date();
  const selectedHDate = new HDate(showDate);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentHDate, setCurrentHDate] = useState(selectedHDate);
  const [showMonthYearPicker, setShowMonthYearPicker] = useState(false);
  const [calendarPos, setCalendarPos] = useState({ top: 0, left: 0 });

  const popupRef = useRef(null);
  const inputRef = useRef();
  const calendarButtonRef = useRef(null);
  const returnFocusRef = useRef(null);
  const replaceAllOnInputRef = useRef(false);
  const rootRef = useRef(null);
  const [themeStyle, setThemeStyle] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [draftDigits, setDraftDigits] = useState("");

  const [transitionDirection, setTransitionDirection] = useState("forward");

  const openCalendar = useCallback((openerEl) => {
    if (disabled) return;
    returnFocusRef.current = openerEl || calendarButtonRef.current;
    setShowCalendar(true);
  }, [disabled]);

  const toggleCalendar = useCallback((openerEl) => {
    if (disabled) return;
    if (showCalendar) {
      setShowCalendar(false);
      setShowMonthYearPicker(false);
    } else {
      openCalendar(openerEl);
    }
  }, [disabled, openCalendar, showCalendar]);

  // Update selectedHDate when value changes (for controlled mode)
  useEffect(() => {
    const iso = isControlled ? value : internalValue;
    const newDate = iso ? isoToLocalDate(iso) : null;
    if (newDate) {
      setCurrentHDate(new HDate(newDate));
    }
  }, [value, internalValue, isControlled]);

  // Internal change handler
  const handleDateChange = useCallback((event) => {
    const newValue = event.target.value;
    if (!allowClear && newValue === "") {
      return;
    }

    if (!isControlled) {
      setInternalValue(newValue);
    }

    if (onChange) {
      onChange(event);
    }
  }, [allowClear, isControlled, onChange]);

  const commitDateInput = useCallback((digits) => {
    if (!digits.length) {
      if (!allowClear) return true;
      handleDateChange({ target: { name, value: "" } });
      return true;
    }
    const iso = parseDigitsToIso(digits) ?? parseTypedGregorianDate(formatDdMmYyyyInput(digits));
    if (!iso || isIsoDisabled(iso, minDate, maxDate, isDateDisabled)) {
      return false;
    }
    handleDateChange({ target: { name, value: iso } });
    return true;
  }, [allowClear, handleDateChange, isDateDisabled, maxDate, minDate, name]);

  const applyDraftDigits = useCallback((digits) => {
    setDraftDigits(digits);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      const formatted = formatDdMmYyyyInput(digits);
      el.setSelectionRange(formatted.length, formatted.length);
    });
  }, []);

  const handleInputFocus = () => {
    replaceAllOnInputRef.current = Boolean(currentValue);
    setIsEditing(true);
    setDraftDigits(isoToDraftDigits(currentValue));
  };

  const handleInputBlur = () => {
    commitDateInput(draftDigits);
    setIsEditing(false);
  };

  const handleInputChange = (event) => {
    const raw = extractDateDigits(event.target.value);
    if (replaceAllOnInputRef.current) {
      replaceAllOnInputRef.current = false;
      applyDraftDigits(normalizeDateDigits(raw));
      return;
    }
    if (raw.length <= draftDigits.length) {
      applyDraftDigits(raw);
      return;
    }
    if (raw.startsWith(draftDigits)) {
      let next = draftDigits;
      for (const ch of raw.slice(draftDigits.length)) {
        if (!canAppendDateDigit(next, ch)) break;
        next += ch;
      }
      applyDraftDigits(next);
      return;
    }
    applyDraftDigits(normalizeDateDigits(raw));
  };

  const handleInputKeyDown = (event) => {
    if (/^\d$/.test(event.key)) {
      if (replaceAllOnInputRef.current) {
        replaceAllOnInputRef.current = false;
        event.preventDefault();
        applyDraftDigits(canAppendDateDigit("", event.key) ? event.key : "");
        return;
      }
      if (!canAppendDateDigit(draftDigits, event.key)) {
        event.preventDefault();
      }
      return;
    }
    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      if (replaceAllOnInputRef.current) {
        replaceAllOnInputRef.current = false;
        applyDraftDigits("");
        return;
      }
      if (draftDigits.length > 0) {
        applyDraftDigits(draftDigits.slice(0, -1));
      }
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (isEditing) {
        commitDateInput(draftDigits);
        setIsEditing(false);
        inputRef.current?.blur();
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openCalendar(inputRef.current);
      return;
    }
    if (event.key === "Escape") {
      setDraftDigits(isoToDraftDigits(currentValue));
      setIsEditing(false);
    }
  };

  const draftFormatted = formatDdMmYyyyInput(draftDigits);
  const draftGhost = getMaskGhostSuffix(draftDigits);

  useEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus();
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      if (replaceAllOnInputRef.current && el.value.length > 0) {
        el.setSelectionRange(0, el.value.length);
      } else {
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }, [isEditing]);

  useEffect(() => {
    if (!showCalendar) return undefined;
    const onEscape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setShowCalendar(false);
        setShowMonthYearPicker(false);
        returnFocusRef.current?.focus?.();
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [showCalendar]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        const inRoot = rootRef.current?.contains(event.target);
        if (!inRoot) {
          setShowCalendar(false);
          setShowMonthYearPicker(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (disabled) {
      setShowCalendar(false);
      setShowMonthYearPicker(false);
    }
  }, [disabled]);

  useEffect(() => {
    if (rootRef.current) {
      setThemeStyle(readThemeVars(rootRef.current));
    }
  }, [className, showCalendar]);

  useEffect(() => {
    if (!showCalendar || !inputRef.current) return undefined;

    const updatePosition = () => {
      setCalendarPos(computeCalendarPosition(
        inputRef.current,
        popupRef.current,
        usePortal,
        showGregorian ? GREGORIAN_POPUP_WIDTH : POPUP_WIDTH,
      ));
    };

    updatePosition();
    let frame2;
    const frame = requestAnimationFrame(() => {
      updatePosition();
      frame2 = requestAnimationFrame(updatePosition);
    });
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      cancelAnimationFrame(frame);
      if (frame2) cancelAnimationFrame(frame2);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [showCalendar, showMonthYearPicker, usePortal, showGregorian]);

  const calendarProps = {
    popupRef,
    currentHDate,
    selectedHDate,
    onChange: handleDateChange,
    setShowCalendar,
    setCurrentHDate,
    setShowMonthYearPicker,
    showMonthYearPicker,
    transitionDirection,
    setTransitionDirection,
    name,
    allowClear,
    labels: mergedLabels,
    minDate,
    maxDate,
    isDateDisabled,
    popupClassName,
    themeStyle,
    showGregorian,
    dir,
    returnFocusRef,
  };

  return (
    <div
      ref={rootRef}
      className={["rhdp", className].filter(Boolean).join(" ")}
      style={{ position: "relative", maxWidth: 360, margin: "auto", fontFamily: "var(--rhdp-font, Arial, sans-serif)" }}
      dir={dir}
    >
      {showLabel && (
        <label htmlFor={inputId} style={{ display: "block", marginBottom: 6 }}>
          {resolvedLabel}{required && " *"}
        </label>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {isEditing ? (
          <div
            className="rhdp-masked-input"
            style={{
              flex: 1,
              minWidth: 0,
              backgroundColor: disabled ? "var(--rhdp-disabled-bg, #f3f4f6)" : "var(--rhdp-surface, white)",
              border: "1px solid var(--rhdp-border, #ccc)",
              borderRadius: 5,
            }}
          >
            <div className="rhdp-masked-input__mirror" dir="ltr" aria-hidden="true">
              <span className="rhdp-masked-input__filled">{draftFormatted}</span>
              {draftGhost ? (
                <span className="rhdp-masked-input__ghost">{draftGhost}</span>
              ) : null}
            </div>
            <input
              ref={inputRef}
              type="text"
              id={inputId}
              name={name}
              required={required}
              disabled={disabled}
              aria-disabled={disabled}
              aria-haspopup="dialog"
              aria-expanded={showCalendar}
              autoComplete="off"
              inputMode="numeric"
              className="rhdp-masked-input__field"
              value={draftFormatted}
              dir="ltr"
              style={{
                cursor: disabled ? "not-allowed" : "text",
                color: disabled ? "var(--rhdp-disabled-text, #9ca3af)" : undefined,
              }}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              onKeyDown={handleInputKeyDown}
            />
          </div>
        ) : (
          <input
            ref={inputRef}
            type="text"
            id={inputId}
            name={name}
            required={required}
            disabled={disabled}
            aria-disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={showCalendar}
            autoComplete="off"
            value={currentValue ? formatHebrewDate(selectedHDate) : ""}
            placeholder={mergedLabels.placeholder}
            dir={dir}
            style={{
              padding: 10,
              borderRadius: 5,
              width: "100%",
              flex: 1,
              minWidth: 0,
              backgroundColor: disabled ? "var(--rhdp-disabled-bg, #f3f4f6)" : "var(--rhdp-surface, white)",
              color: disabled ? "var(--rhdp-disabled-text, #9ca3af)" : "var(--rhdp-text, #444)",
              fontWeight: "bold",
              cursor: disabled ? "not-allowed" : "text",
              border: "1px solid var(--rhdp-border, #ccc)",
            }}
            onFocus={handleInputFocus}
            onKeyDown={handleInputKeyDown}
          />
        )}
        <button
          ref={calendarButtonRef}
          onClick={() => toggleCalendar(calendarButtonRef.current)}
          type="button"
          disabled={disabled}
          aria-disabled={disabled}
          aria-label={mergedLabels.openCalendar}
          aria-haspopup="dialog"
          aria-expanded={showCalendar}
          style={{
            cursor: disabled ? "not-allowed" : "pointer",
            padding: 8,
            color: disabled ? "var(--rhdp-disabled-text, #9ca3af)" : "var(--rhdp-primary, #4da6ff)",
            border: "none",
            borderRadius: 6,
            background: "none",
            fontSize: 22,
          }}
        >
          <IoCalendarOutline aria-hidden="true" />
        </button>
      </div>

      {showCalendar && !disabled && (
        usePortal
          ? createPortal(
            <CalendarPopup
              {...calendarProps}
              calendarPos={calendarPos}
            />,
            document.body
          )
          :
          <CalendarPopup
            {...calendarProps}
            calendarPos={calendarPos}
          />

      )}
    </div>
  );
};

const hebrewMonths = [
  "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול",
  "תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳"
];

const hebrewNumber = (num) => {
  const hebrewDigits = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י"];
  const tens = ["", "י", "כ", "ל"];
  if (num === 15) return "טו";
  if (num === 16) return "טז";
  if (num <= 10) return hebrewDigits[num];
  if (num < 20) return "י" + hebrewDigits[num - 10];
  if (num <= 30) {
    const ten = Math.floor(num / 10);
    const unit = num % 10;
    return tens[ten] + hebrewDigits[unit];
  }
  return num;
};

const formatHebrewDate = (hdate) => {
  try {
    const day = hdate.getDate();
    let monthIndex = hdate.getMonth() - 1;
    if (monthIndex === 11 && !hdate.isLeapYear()) monthIndex = 11;
    else if (monthIndex === 12 && !hdate.isLeapYear()) monthIndex = 11;
    const month = hebrewMonths[monthIndex] || "";
    const year = hdate.renderGematriya().split(" ").pop();
    return `${hebrewNumber(day)} ${month} ${year}`;
  } catch (e) {
    console.error('Error formatting Hebrew date:', e);
    return 'שגיאה בתאריך';
  }
};

export default HebrewDatePicker;
