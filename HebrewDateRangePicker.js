import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { IoCalendarOutline } from "react-icons/io5";
import { HDate } from "@hebcal/core";
import "./HebrewDatePicker.css";
import CalendarPopup from "./CalendarPopup";
import {
  formatHebrewRangeDisplay,
  isIsoDisabled,
  isoToLocalDate,
  normalizeRangeValue,
} from "./dateUtils";
import {
  canAppendRangeDateDigit,
  extractRangeDateDigits,
  formatRangeDdMmYyyyInput,
  getRangeMaskGhostSuffix,
  isoRangeToDraftDigits,
  normalizeRangeDateDigits,
  parseRangeDigitsToValue,
} from "./dateInputMask";
import {
  POPUP_WIDTH,
  GREGORIAN_POPUP_WIDTH,
  DUAL_POPUP_WIDTH,
  DUAL_GREGORIAN_POPUP_WIDTH,
  readThemeVars,
  computeCalendarPosition,
} from "./popupShell";

const EMPTY_RANGE = { start: null, end: null };

const DEFAULT_LABELS = {
  placeholder: "בחר טווח תאריכים",
  placeholderKeyboard: "DD/MM/YYYY – DD/MM/YYYY",
  today: "היום",
  clear: "נקה",
  nextMonth: "חודש הבא",
  prevMonth: "חודש קודם",
  openCalendar: "פתיחת לוח שנה",
  chooseMonthYear: "בחירת חודש ושנה",
  chooseGregorianMonthYear: "בחירת חודש ושנה לועזיים",
  calendarDialog: "בחירת טווח תאריכים עברי",
  dayGrid: "ימי החודש",
  rangeSeparator: " – ",
};

const HebrewDateRangePicker = ({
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
  markedDates,
  getDayMeta,
  /** 1 = one month, 2 = two months side by side (from / to). Default 2. */
  calendars = 2,
  ariaInvalid,
  ariaDescribedBy,
}) => {
  const calendarCount = Number(calendars) === 1 ? 1 : 2;
  const resolvedLabel = label === undefined ? "בחר טווח תאריכים" : label;
  const showLabel = typeof resolvedLabel === "string";
  const inputId = id ?? name;
  const mergedLabels = { ...DEFAULT_LABELS, ...labels };
  const rangeSeparator = mergedLabels.rangeSeparator || " – ";

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(() => normalizeRangeValue(defaultValue || EMPTY_RANGE));
  const currentValue = normalizeRangeValue(isControlled ? value : internalValue);

  const anchorIso = currentValue.start || currentValue.end;
  const showDate = isoToLocalDate(anchorIso) ?? new Date();
  const selectedHDate = new HDate(showDate);
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentHDate, setCurrentHDate] = useState(selectedHDate);
  const [showMonthYearPicker, setShowMonthYearPicker] = useState(false);
  const [calendarPos, setCalendarPos] = useState({ top: 0, left: 0 });
  const [transitionDirection, setTransitionDirection] = useState("forward");

  const popupRef = useRef(null);
  const inputRef = useRef();
  const calendarButtonRef = useRef(null);
  const returnFocusRef = useRef(null);
  const replaceAllOnInputRef = useRef(false);
  const rootRef = useRef(null);
  const [themeStyle, setThemeStyle] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [draftDigits, setDraftDigits] = useState("");

  const openCalendar = useCallback((openerEl) => {
    if (disabled) return;
    returnFocusRef.current = openerEl || calendarButtonRef.current;
    const iso = currentValue.start || currentValue.end;
    const date = isoToLocalDate(iso) ?? new Date();
    setCurrentHDate(new HDate(date));
    setShowMonthYearPicker(false);
    setShowCalendar(true);
  }, [currentValue.end, currentValue.start, disabled]);

  const toggleCalendar = useCallback((openerEl) => {
    if (disabled) return;
    if (showCalendar) {
      setShowCalendar(false);
      setShowMonthYearPicker(false);
    } else {
      openCalendar(openerEl);
    }
  }, [disabled, openCalendar, showCalendar]);

  useEffect(() => {
    const iso = currentValue.start || currentValue.end;
    const newDate = iso ? isoToLocalDate(iso) : null;
    if (newDate) {
      setCurrentHDate(new HDate(newDate));
    }
  }, [currentValue.start, currentValue.end]);

  const handleRangeChange = useCallback((event) => {
    const next = normalizeRangeValue(event.target.value || EMPTY_RANGE);
    if (!allowClear && !next.start && !next.end) {
      return;
    }
    if (!isControlled) {
      setInternalValue(next);
    }
    onChange?.({ target: { name, value: next } });
  }, [allowClear, isControlled, name, onChange]);

  const commitRangeInput = useCallback((digits) => {
    if (!digits.length) {
      if (!allowClear) return true;
      handleRangeChange({ target: { name, value: EMPTY_RANGE } });
      return true;
    }
    const parsed = parseRangeDigitsToValue(digits);
    if (parsed.incomplete) return false;

    let { start, end } = parsed;
    if (start && isIsoDisabled(start, minDate, maxDate, isDateDisabled)) return false;
    if (end && isIsoDisabled(end, minDate, maxDate, isDateDisabled)) return false;
    if (start && end && end < start) {
      const swapped = { start: end, end: start };
      start = swapped.start;
      end = swapped.end;
    }
    handleRangeChange({ target: { name, value: { start, end } } });
    return true;
  }, [allowClear, handleRangeChange, isDateDisabled, maxDate, minDate, name]);

  const applyDraftDigits = useCallback((digits) => {
    setDraftDigits(digits);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      const formatted = formatRangeDdMmYyyyInput(digits, rangeSeparator);
      el.setSelectionRange(formatted.length, formatted.length);
    });
  }, [rangeSeparator]);

  const handleInputFocus = () => {
    replaceAllOnInputRef.current = Boolean(currentValue.start || currentValue.end);
    setIsEditing(true);
    setDraftDigits(isoRangeToDraftDigits(currentValue));
  };

  const handleInputBlur = () => {
    if (!isEditing) return;
    commitRangeInput(draftDigits);
    setIsEditing(false);
  };

  const handleInputChange = (event) => {
    const raw = extractRangeDateDigits(event.target.value);
    if (replaceAllOnInputRef.current) {
      replaceAllOnInputRef.current = false;
      applyDraftDigits(normalizeRangeDateDigits(raw));
      return;
    }
    if (raw.length <= draftDigits.length) {
      applyDraftDigits(raw);
      return;
    }
    if (raw.startsWith(draftDigits)) {
      let next = draftDigits;
      for (const ch of raw.slice(draftDigits.length)) {
        if (!canAppendRangeDateDigit(next, ch)) break;
        next += ch;
      }
      applyDraftDigits(next);
      return;
    }
    applyDraftDigits(normalizeRangeDateDigits(raw));
  };

  const handleInputKeyDown = (event) => {
    if (/^\d$/.test(event.key)) {
      if (replaceAllOnInputRef.current) {
        replaceAllOnInputRef.current = false;
        event.preventDefault();
        applyDraftDigits(canAppendRangeDateDigit("", event.key) ? event.key : "");
        return;
      }
      if (!canAppendRangeDateDigit(draftDigits, event.key)) {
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
        commitRangeInput(draftDigits);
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
      setDraftDigits(isoRangeToDraftDigits(currentValue));
      setIsEditing(false);
    }
  };

  const draftFormatted = formatRangeDdMmYyyyInput(draftDigits, rangeSeparator);
  const draftGhost = getRangeMaskGhostSuffix(draftDigits, rangeSeparator);
  const displayValue = formatHebrewRangeDisplay(
    currentValue.start,
    currentValue.end,
    rangeSeparator,
  );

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
      const popupWidth = calendarCount === 2
        ? (showGregorian ? DUAL_GREGORIAN_POPUP_WIDTH : DUAL_POPUP_WIDTH)
        : (showGregorian ? GREGORIAN_POPUP_WIDTH : POPUP_WIDTH);
      setCalendarPos(computeCalendarPosition(
        inputRef.current,
        popupRef.current,
        usePortal,
        popupWidth,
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
  }, [showCalendar, showMonthYearPicker, usePortal, showGregorian, calendarCount]);

  const calendarProps = {
    popupRef,
    currentHDate,
    selectedHDate,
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
    markedDates,
    getDayMeta,
    selectionMode: "range",
    rangeStart: currentValue.start,
    rangeEnd: currentValue.end,
    onRangeChange: handleRangeChange,
    calendars: calendarCount,
  };

  return (
    <div
      ref={rootRef}
      className={["rhdp", "rhdp-range", className].filter(Boolean).join(" ")}
      style={{ position: "relative", maxWidth: 420, margin: "auto", fontFamily: "var(--rhdp-font, Arial, sans-serif)" }}
      dir={dir}
    >
      {showLabel && (
        <label htmlFor={inputId} style={{ display: "block", marginBottom: 6 }}>
          {resolvedLabel}{required && " *"}
        </label>
      )}
      <div className="rhdp-input-row">
        <div
          className={[
            "rhdp-input-shell",
            disabled && "rhdp-input-shell--disabled",
            isEditing && "rhdp-input-shell--editing",
          ].filter(Boolean).join(" ")}
        >
          {isEditing && (
            <div className="rhdp-masked-input__mirror" dir="ltr" aria-hidden="true">
              <span className="rhdp-masked-input__filled">{draftFormatted}</span>
              {draftGhost ? (
                <span className="rhdp-masked-input__ghost">{draftGhost}</span>
              ) : null}
            </div>
          )}
          <input
            ref={inputRef}
            type="text"
            id={inputId}
            name={name}
            required={required}
            disabled={disabled}
            readOnly={!isEditing}
            aria-disabled={disabled}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            aria-haspopup="dialog"
            aria-expanded={showCalendar}
            autoComplete="off"
            inputMode={isEditing ? "numeric" : undefined}
            className={[
              "rhdp-input-field",
              isEditing && "rhdp-masked-input__field",
            ].filter(Boolean).join(" ")}
            value={isEditing ? draftFormatted : displayValue}
            placeholder={isEditing ? "" : mergedLabels.placeholder}
            dir={isEditing ? "ltr" : dir}
            style={{ cursor: disabled ? "not-allowed" : "text" }}
            onChange={isEditing ? handleInputChange : undefined}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            onKeyDown={handleInputKeyDown}
          />
        </div>
        <button
          ref={calendarButtonRef}
          className="rhdp-calendar-btn"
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
          : (
            <CalendarPopup
              {...calendarProps}
              calendarPos={calendarPos}
            />
          )
      )}
    </div>
  );
};

export default HebrewDateRangePicker;
