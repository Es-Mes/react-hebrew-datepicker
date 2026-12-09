import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoArrowUp, IoArrowDown } from "react-icons/io5";
import { FaCaretDown } from "react-icons/fa";
import { HDate } from "@hebcal/core";
import {
  addHebrewMonths,
  hebrewDayToIso,
  isIsoDisabled,
  moveHebrewDay,
} from "./dateUtils";
import "./HebrewDatePicker.css";

const hebrewMonths = [
  "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול",
  "תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳",
];

const daysOfWeek = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

const DEFAULT_GREGORIAN_MONTHS = [
  "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
  "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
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

const hebrewYearFromIso = (iso) => new HDate(new Date(`${iso}T12:00:00`)).getFullYear();

const getSelectableYears = (currentYear, minDate, maxDate) => {
  if (!minDate && !maxDate) {
    return Array.from({ length: 60 }, (_, i) => currentYear - 30 + i);
  }
  const minYear = minDate ? hebrewYearFromIso(minDate) : currentYear - 30;
  const maxYear = maxDate ? hebrewYearFromIso(maxDate) : currentYear + 30;
  const years = [];
  for (let year = minYear; year <= maxYear; year++) {
    years.push(year);
  }
  return years;
};

const gregorianYearFromIso = (iso) => new Date(`${iso}T12:00:00`).getFullYear();

const getSelectableGregorianYears = (currentYear, minDate, maxDate) => {
  if (!minDate && !maxDate) {
    return Array.from({ length: 60 }, (_, i) => currentYear - 30 + i);
  }
  const minYear = minDate ? gregorianYearFromIso(minDate) : currentYear - 30;
  const maxYear = maxDate ? gregorianYearFromIso(maxDate) : currentYear + 30;
  const years = [];
  for (let year = minYear; year <= maxYear; year++) {
    years.push(year);
  }
  return years;
};

const gregorianDateForHebrewDay = (day, month, year) => (
  new HDate(day, month, year).greg()
);

const scrollChildToCenter = (container, child) => {
  if (!container || !child) return;
  const top = child.offsetTop - container.clientHeight / 2 + child.clientHeight / 2;
  container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
};

const formatGregorianBarLabel = (hdate, monthNames) => {
  const daysInMonth = hdate.daysInMonth();
  const firstGreg = new HDate(1, hdate.getMonth(), hdate.getFullYear()).greg();
  const lastGreg = new HDate(daysInMonth, hdate.getMonth(), hdate.getFullYear()).greg();
  const startName = monthNames[firstGreg.getMonth()];
  const endName = monthNames[lastGreg.getMonth()];
  const startYear = firstGreg.getFullYear();
  const endYear = lastGreg.getFullYear();
  if (firstGreg.getMonth() === lastGreg.getMonth() && startYear === endYear) {
    return `${startName} ${startYear}`;
  }
  if (startYear === endYear) {
    return `${startName}–${endName} ${startYear}`;
  }
  return `${startName} ${startYear}–${endName} ${endYear}`;
};

const getFocusableElements = (root) => {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
};

const CalendarPopup = ({
  popupRef,
  calendarPos,
  currentHDate,
  selectedHDate,
  onChange,
  setShowCalendar,
  setCurrentHDate,
  showMonthYearPicker,
  setShowMonthYearPicker,
  transitionDirection,
  setTransitionDirection,
  name,
  allowClear = true,
  labels = {},
  minDate,
  maxDate,
  isDateDisabled,
  popupClassName,
  themeStyle,
  showGregorian = false,
  dir = "rtl",
  returnFocusRef,
}) => {
  const yearScrollRef = useRef(null);
  const calendarBodyRef = useRef(null);
  const gregorianMonthScrollRef = useRef(null);
  const gregorianYearScrollRef = useRef(null);
  const dayButtonRefs = useRef({});
  const [showGregorianPicker, setShowGregorianPicker] = useState(false);
  const [focusedDay, setFocusedDay] = useState(null);
  const [pickerTouched, setPickerTouched] = useState({ month: false, year: false });
  const gregorianMonths = labels.gregorianMonths?.length === 12
    ? labels.gregorianMonths
    : DEFAULT_GREGORIAN_MONTHS;

  const calendarDialogLabel = labels.calendarDialog || "בחירת תאריך עברי";

  const closeCalendar = useCallback(() => {
    setShowCalendar(false);
    setShowMonthYearPicker(false);
    setShowGregorianPicker(false);
    requestAnimationFrame(() => {
      returnFocusRef?.current?.focus?.();
    });
  }, [returnFocusRef, setShowCalendar, setShowMonthYearPicker]);

  const initialFocusDay = useMemo(() => {
    const month = currentHDate.getMonth();
    const year = currentHDate.getFullYear();
    const selectedInView =
      selectedHDate.getMonth() === month &&
      selectedHDate.getFullYear() === year
        ? selectedHDate.getDate()
        : null;
    if (selectedInView) return selectedInView;
    const today = new HDate();
    if (today.getMonth() === month && today.getFullYear() === year) {
      return today.getDate();
    }
    return 1;
  }, [currentHDate, selectedHDate]);

  useEffect(() => {
    setFocusedDay(initialFocusDay);
  }, [initialFocusDay, showMonthYearPicker, showGregorianPicker]);

  useEffect(() => {
    if (showMonthYearPicker) {
      setPickerTouched({ month: false, year: false });
    }
  }, [showMonthYearPicker]);

  useEffect(() => {
    if (focusedDay == null) return;
    const el = dayButtonRefs.current[focusedDay];
    el?.focus?.();
  }, [focusedDay, currentHDate, showMonthYearPicker, showGregorianPicker]);

  useEffect(() => {
    const el = calendarBodyRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      if (showMonthYearPicker || showGregorianPicker) return;
      event.preventDefault();
      if (event.deltaY > 0) {
        setTransitionDirection("forward");
        setCurrentHDate(addHebrewMonths(currentHDate, 1));
      } else if (event.deltaY < 0) {
        setTransitionDirection("backward");
        setCurrentHDate(addHebrewMonths(currentHDate, -1));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [currentHDate, setCurrentHDate, setTransitionDirection, showGregorianPicker, showMonthYearPicker]);

  const handlePopupKeyDown = (event) => {
    if (event.key !== "Tab" || !popupRef.current) return;
    const focusable = getFocusableElements(popupRef.current);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  useEffect(() => {
    if (showMonthYearPicker && yearScrollRef.current) {
      const currentYearElement = yearScrollRef.current.querySelector(`[data-year="${currentHDate.getFullYear()}"]`);
      if (currentYearElement) {
        setTimeout(() => {
          currentYearElement.scrollIntoView({ block: "center", behavior: "smooth" });
        }, 50);
      }
    }
  }, [showMonthYearPicker, currentHDate]);

  useEffect(() => {
    if (!showGregorianPicker) return undefined;
    const focusDate = gregorianDateForHebrewDay(1, currentHDate.getMonth(), currentHDate.getFullYear());
    const timeoutId = setTimeout(() => {
      const monthContainer = gregorianMonthScrollRef.current;
      const yearContainer = gregorianYearScrollRef.current;
      scrollChildToCenter(monthContainer, monthContainer?.querySelector(`[data-month="${focusDate.getMonth()}"]`));
      scrollChildToCenter(yearContainer, yearContainer?.querySelector(`[data-year="${focusDate.getFullYear()}"]`));
    }, 50);
    return () => clearTimeout(timeoutId);
  }, [showGregorianPicker, currentHDate]);

  const firstOfMonth = new HDate(1, currentHDate.getMonth(), currentHDate.getFullYear());
  const firstWeekday = firstOfMonth.getDay();
  const daysInMonth = currentHDate.daysInMonth();

  const daysArray = Array(firstWeekday).fill(null).concat(
    Array.from({ length: daysInMonth }, (_, i) => i + 1)
  );

  const handleSelect = (day) => {
    if (!day) return;
    const iso = hebrewDayToIso(day, currentHDate.getMonth(), currentHDate.getFullYear());
    if (isIsoDisabled(iso, minDate, maxDate, isDateDisabled)) return;
    onChange?.({ target: { name, value: iso } });
    closeCalendar();
  };

  const tryCloseMonthYearPicker = (nextTouched) => {
    if (nextTouched.month && nextTouched.year) {
      setShowMonthYearPicker(false);
    }
  };

  const dayKeyDelta = (key) => {
    const forward = dir === "rtl" ? -1 : 1;
    const back = dir === "rtl" ? 1 : -1;
    switch (key) {
      case "ArrowRight": return forward;
      case "ArrowLeft": return back;
      case "ArrowDown": return 7;
      case "ArrowUp": return -7;
      default: return 0;
    }
  };

  const focusNextEnabledDay = (startDay, delta) => {
    let { day, month, year } = moveHebrewDay(
      startDay,
      currentHDate.getMonth(),
      currentHDate.getFullYear(),
      delta
    );
    for (let i = 0; i < 62; i++) {
      const iso = hebrewDayToIso(day, month, year);
      if (!isIsoDisabled(iso, minDate, maxDate, isDateDisabled)) {
        if (month !== currentHDate.getMonth() || year !== currentHDate.getFullYear()) {
          setCurrentHDate(new HDate(1, month, year));
        }
        setFocusedDay(day);
        return;
      }
      ({ day, month, year } = moveHebrewDay(day, month, year, delta > 0 ? 1 : -1));
    }
  };

  const handleDayKeyDown = (event, day) => {
    const delta = dayKeyDelta(event.key);
    if (delta !== 0) {
      event.preventDefault();
      focusNextEnabledDay(day, delta);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleSelect(day);
    }
  };

  const todayHDate = new HDate();
  const todayIso = hebrewDayToIso(
    todayHDate.getDate(),
    todayHDate.getMonth(),
    todayHDate.getFullYear()
  );
  const todayBlocked = isIsoDisabled(todayIso, minDate, maxDate, isDateDisabled);
  const selectableYears = getSelectableYears(currentHDate.getFullYear(), minDate, maxDate);
  const focusGregorian = gregorianDateForHebrewDay(1, currentHDate.getMonth(), currentHDate.getFullYear());
  const selectableGregorianYears = getSelectableGregorianYears(focusGregorian.getFullYear(), minDate, maxDate);
  const gregorianBarLabel = formatGregorianBarLabel(currentHDate, gregorianMonths);

  const openHebrewPicker = () => {
    setShowGregorianPicker(false);
    setShowMonthYearPicker((prev) => !prev);
  };

  const openGregorianPicker = () => {
    setShowMonthYearPicker(false);
    setShowGregorianPicker((prev) => !prev);
  };

  const jumpToGregorianMonth = (monthIndex, year) => {
    setCurrentHDate(new HDate(new Date(year, monthIndex, 1, 12)));
    setShowGregorianPicker(false);
  };

  return (
    <>
      <div
        style={{ position: "fixed", inset: 0, zIndex: 3000 }}
        onClick={() => closeCalendar()}
        aria-hidden="true"
      />
      <div
        ref={popupRef}
        role="dialog"
        aria-modal="true"
        aria-label={calendarDialogLabel}
        onKeyDown={handlePopupKeyDown}
        className={["rhdp-popup", "calendar-popup", showGregorian && "rhdp-popup-gregorian", popupClassName].filter(Boolean).join(" ")}
        dir={dir}
        style={{
          position: "absolute",
          top: calendarPos.top,
          bottom: calendarPos.bottom,
          left: calendarPos.left,
          backgroundColor: "var(--rhdp-surface, white)",
          borderRadius: "var(--rhdp-radius, 12px)",
          boxShadow: "var(--rhdp-shadow, 0 4px 15px rgba(0,0,0,0.3))",
          padding: showGregorian ? "10px 12px" : 12,
          width: showGregorian ? 280 : 272,
          maxHeight: Number.isFinite(calendarPos.maxHeight) ? calendarPos.maxHeight : undefined,
          overflow: "hidden",
          boxSizing: "border-box",
          fontFamily: "var(--rhdp-font, Arial, sans-serif)",
          zIndex: 10000,
          ...themeStyle,
        }}
      >
        <div className="rhdp-popup-header" style={{ marginBottom: showGregorian ? 6 : 8, borderBottom: "1px solid var(--rhdp-divider, #eee)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <button
              type="button"
              style={{
                margin: 0,
                fontSize: 16,
                color: "var(--rhdp-primary, #4da6ff)",
                cursor: "pointer",
                background: "none",
                border: "none",
                padding: 0,
                fontWeight: "bold",
              }}
              onClick={openHebrewPicker}
              aria-expanded={showMonthYearPicker}
              aria-label={labels.chooseMonthYear || "בחירת חודש ושנה"}
            >
              {hebrewMonths[currentHDate.getMonth() - 1]} {new HDate(1, currentHDate.getMonth(), currentHDate.getFullYear()).renderGematriya().split(" ").pop()}
              <FaCaretDown aria-hidden="true" />
            </button>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="arrowBtn icon-tooltip"
                aria-label={labels.nextMonth || "חודש הבא"}
                onClick={() => {
                  setTransitionDirection("forward");
                  setCurrentHDate(addHebrewMonths(currentHDate, 1));
                }}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 18,
                  cursor: "pointer",
                  color: "var(--rhdp-primary, #4da6ff)",
                  padding: showGregorian ? "4px" : "6px",
                }}
              >
                <IoArrowDown aria-hidden="true" />
                <span className="tooltip-text next" aria-hidden="true">
                  {labels.nextMonth || "חודש הבא"}
                </span>
              </button>
              <button
                type="button"
                className="arrowBtn icon-tooltip"
                aria-label={labels.prevMonth || "חודש קודם"}
                onClick={() => {
                  setTransitionDirection("backward");
                  setCurrentHDate(addHebrewMonths(currentHDate, -1));
                }}
                style={{
                  background: "transparent",
                  border: "none",
                  fontSize: 18,
                  cursor: "pointer",
                  color: "var(--rhdp-primary, #4da6ff)",
                  padding: showGregorian ? "4px" : "6px",
                }}
              >
                <IoArrowUp aria-hidden="true" />
                <span className="tooltip-text prev" aria-hidden="true">
                  {labels.prevMonth || "חודש קודם"}
                </span>
              </button>
            </div>
          </div>
          {showGregorian && (
            <button
              type="button"
              className="rhdp-gregorian-bar"
              onClick={openGregorianPicker}
              aria-expanded={showGregorianPicker}
            >
              {gregorianBarLabel}
              <FaCaretDown aria-hidden="true" />
            </button>
          )}
        </div>

        <div ref={calendarBodyRef} className="rhdp-calendar-body">
          {showMonthYearPicker && (
            <div className="month-year-picker rhdp-month-year-overlay" role="group" aria-label={labels.chooseMonthYear || "בחירת חודש ושנה"}>
              <div className="rhdp-month-year-column" style={{ direction: "rtl" }}>
                {hebrewMonths.map((monthName, i) => (
                  <button
                    key={i + 1}
                    type="button"
                    className="rhdp-picker-item"
                    onClick={() => {
                      setCurrentHDate(new HDate(1, i + 1, currentHDate.getFullYear()));
                      setPickerTouched((prev) => {
                        const next = { ...prev, month: true };
                        tryCloseMonthYearPicker(next);
                        return next;
                      });
                    }}
                    style={{
                      padding: 6,
                      cursor: "pointer",
                      color: currentHDate.getMonth() === i + 1 ? "var(--rhdp-on-primary, white)" : "var(--rhdp-muted, #333)",
                      backgroundColor: currentHDate.getMonth() === i + 1 ? "var(--rhdp-primary, #4da6ff)" : "transparent",
                      borderRadius: 6,
                      border: "none",
                      width: "100%",
                      textAlign: "inherit",
                      font: "inherit",
                    }}
                  >
                    {monthName}
                  </button>
                ))}
              </div>
              <div
                ref={yearScrollRef}
                className="rhdp-month-year-column"
                style={{ direction: "rtl" }}
              >
                {selectableYears.map((year) => {
                  const label = new HDate(1, 1, year).renderGematriya().split(" ").pop();
                  return (
                    <button
                      key={year}
                      type="button"
                      data-year={year}
                      className="rhdp-picker-item"
                      onClick={() => {
                        setCurrentHDate(new HDate(1, currentHDate.getMonth(), year));
                        setPickerTouched((prev) => {
                          const next = { ...prev, year: true };
                          tryCloseMonthYearPicker(next);
                          return next;
                        });
                      }}
                      style={{
                        padding: 6,
                        cursor: "pointer",
                        color: currentHDate.getFullYear() === year ? "var(--rhdp-on-primary, white)" : "var(--rhdp-muted, #333)",
                        backgroundColor: currentHDate.getFullYear() === year ? "var(--rhdp-primary, #4da6ff)" : "transparent",
                        borderRadius: 6,
                        border: "none",
                        width: "100%",
                        textAlign: "inherit",
                        font: "inherit",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {showGregorianPicker && (
            <div className="month-year-picker rhdp-month-year-overlay">
              <div ref={gregorianMonthScrollRef} className="rhdp-month-year-column" style={{ direction: "rtl" }}>
                {gregorianMonths.map((monthName, monthIndex) => (
                  <button
                    key={monthName}
                    type="button"
                    data-month={monthIndex}
                    className="rhdp-picker-item"
                    onClick={() => jumpToGregorianMonth(monthIndex, focusGregorian.getFullYear())}
                    style={{
                      padding: 6,
                      cursor: "pointer",
                      color: focusGregorian.getMonth() === monthIndex ? "var(--rhdp-on-primary, white)" : "var(--rhdp-muted, #333)",
                      backgroundColor: focusGregorian.getMonth() === monthIndex ? "var(--rhdp-primary, #4da6ff)" : "transparent",
                      borderRadius: 6,
                      border: "none",
                      width: "100%",
                      textAlign: "inherit",
                      font: "inherit",
                    }}
                  >
                    {monthName}
                  </button>
                ))}
              </div>
              <div
                ref={gregorianYearScrollRef}
                className="rhdp-month-year-column"
                style={{ direction: "rtl" }}
              >
                {selectableGregorianYears.map((year) => (
                  <button
                    key={year}
                    type="button"
                    data-year={year}
                    className="rhdp-picker-item"
                    onClick={() => jumpToGregorianMonth(focusGregorian.getMonth(), year)}
                    style={{
                      padding: 6,
                      cursor: "pointer",
                      color: focusGregorian.getFullYear() === year ? "var(--rhdp-on-primary, white)" : "var(--rhdp-muted, #333)",
                      backgroundColor: focusGregorian.getFullYear() === year ? "var(--rhdp-primary, #4da6ff)" : "transparent",
                      borderRadius: 6,
                      border: "none",
                      width: "100%",
                      textAlign: "inherit",
                      font: "inherit",
                    }}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div
            key={currentHDate.toString()}
            role="grid"
            aria-label={labels.dayGrid || "ימי החודש"}
            className={`calendar-days ${transitionDirection === "forward" ? "slide-right" : "slide-left"}`}
            style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: showGregorian ? 2 : 3, textAlign: "center" }}
          >
            {daysOfWeek.map((d) => (
              <div key={d} role="columnheader" className="rhdp-weekday" style={{ fontWeight: "bold", color: "var(--rhdp-primary, #4da6ff)" }}>{d}</div>
            ))}
            {daysArray.map((day, i) => {
              if (!day) return <div key={i} role="gridcell" />;
              const iso = hebrewDayToIso(day, currentHDate.getMonth(), currentHDate.getFullYear());
              const dayDisabled = isIsoDisabled(iso, minDate, maxDate, isDateDisabled);
              const gregorianDay = showGregorian
                ? gregorianDateForHebrewDay(day, currentHDate.getMonth(), currentHDate.getFullYear()).getDate()
                : null;
              const isSelected =
                selectedHDate.getDate() === day &&
                selectedHDate.getMonth() === currentHDate.getMonth() &&
                selectedHDate.getFullYear() === currentHDate.getFullYear();
              const tabFocus = focusedDay === day ? 0 : -1;
              return (
                <button
                  key={i}
                  type="button"
                  ref={(el) => {
                    if (el) dayButtonRefs.current[day] = el;
                  }}
                  role="gridcell"
                  disabled={dayDisabled}
                  aria-disabled={dayDisabled}
                  tabIndex={dayDisabled ? -1 : tabFocus}
                  aria-selected={isSelected}
                  onKeyDown={(event) => !dayDisabled && handleDayKeyDown(event, day)}
                  onClick={() => handleSelect(day)}
                  onFocus={() => setFocusedDay(day)}
                  className={`date-picker-day${isSelected ? " selected" : ""}${dayDisabled ? " disabled" : ""}${showGregorian ? " rhdp-day-dual" : ""}`}
                  style={{
                    minWidth: showGregorian ? 34 : 32,
                    minHeight: showGregorian ? 34 : 32,
                    backgroundColor: dayDisabled
                      ? "var(--rhdp-disabled-bg, #f3f4f6)"
                      : isSelected
                        ? "var(--rhdp-primary, #4da6ff)"
                        : "var(--rhdp-surface, #ffffff)",
                    color: dayDisabled
                      ? "var(--rhdp-disabled-text, #9ca3af)"
                      : isSelected
                        ? "var(--rhdp-on-primary, #ffffff)"
                        : "var(--rhdp-text, #444)",
                    borderRadius: 8,
                    fontSize: 14,
                    cursor: dayDisabled ? "not-allowed" : "pointer",
                    padding: showGregorian ? 0 : 6,
                    transition: "border .2s,background .2s,color .2s",
                    boxSizing: "border-box",
                    margin: 0,
                  }}
                >
                  <span className={showGregorian ? "rhdp-hebrew-day" : undefined}>{hebrewNumber(day)}</span>
                  {showGregorian && (
                    <span className="rhdp-gregorian-day">{gregorianDay}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rhdp-footer-actions">
          <button
            type="button"
            className="rhdp-footer-btn"
            disabled={todayBlocked}
            onClick={() => {
              setCurrentHDate(todayHDate);
              if (todayBlocked) return;
              onChange?.({ target: { name, value: todayIso } });
              closeCalendar();
            }}
          >
            {labels.today || "היום"}
          </button>

          {allowClear && (
            <button
              type="button"
              className="rhdp-footer-btn"
              onClick={() => {
                onChange?.({ target: { name, value: "" } });
                closeCalendar();
              }}
            >
              {labels.clear || "נקה"}
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default CalendarPopup;