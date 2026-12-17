import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IoArrowUp, IoArrowDown } from "react-icons/io5";
import { FaCaretDown } from "react-icons/fa";
import { HDate } from "@hebcal/core";
import {
  addHebrewMonths,
  compareHebrewMonth,
  formatHebrewDate,
  hebrewDayToIso,
  isIsoDisabled,
  isIsoInRange,
  isoToHebrewMonthStart,
  isoToLocalDate,
  moveHebrewDay,
  resolveDayMeta,
} from "./dateUtils";
import MonthYearPickerOverlay, {
  emptyPickerTouched,
  getSelectableYearList,
} from "./MonthYearPicker";
import "./HebrewDatePicker.css";

const hebrewMonths = [
  "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול",
  "תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳",
];

const daysOfWeek = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

const DEFAULT_WEEKDAY_NAMES = [
  "יום ראשון", "יום שני", "יום שלישי", "יום רביעי", "יום חמישי", "יום שישי", "שבת",
];

const DEFAULT_GREGORIAN_MONTHS = [
  "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
  "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
];

const chunkWeeks = (days) => {
  const padded = [...days];
  while (padded.length % 7 !== 0) padded.push(null);
  const rows = [];
  for (let i = 0; i < padded.length; i += 7) {
    rows.push(padded.slice(i, i + 7));
  }
  return rows;
};

const formatGregorianFull = (date) => {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getFullYear()}`;
};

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
const gregorianYearFromIso = (iso) => new Date(`${iso}T12:00:00`).getFullYear();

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
  markedDates,
  getDayMeta,
  selectionMode = "single",
  rangeStart = null,
  rangeEnd = null,
  onRangeChange,
  calendars = 1,
}) => {
  const isRangeMode = selectionMode === "range";
  const isDualCalendars = isRangeMode && Number(calendars) === 2;
  const yearScrollRef = useRef(null);
  const calendarBodyRef = useRef(null);
  const gregorianMonthScrollRef = useRef(null);
  const gregorianYearScrollRef = useRef(null);
  const dayButtonRefs = useRef({});
  const [showGregorianPicker, setShowGregorianPicker] = useState(false);
  const [focusedDay, setFocusedDay] = useState(null);
  const [hoverIso, setHoverIso] = useState(null);
  const [endPanelHDate, setEndPanelHDate] = useState(null);
  const [completeRangePinned, setCompleteRangePinned] = useState(false);
  const [pickerTouched, setPickerTouched] = useState({ month: false, year: false });
  const gregorianMonths = labels.gregorianMonths?.length === 12
    ? labels.gregorianMonths
    : DEFAULT_GREGORIAN_MONTHS;
  const rangeFromLabel = labels.rangeFrom || "מ־";
  const rangeToLabel = labels.rangeTo || "עד־";
  /** After start is chosen (dual only): lock "from" panel; navigate only "to" panel. */
  const isStartPanelLocked = Boolean(isDualCalendars && rangeStart && !rangeEnd);
  const isCompleteRangePinned = Boolean(isDualCalendars && rangeStart && rangeEnd && completeRangePinned);
  const isFromPanelLocked = isStartPanelLocked || isCompleteRangePinned;

  const calendarDialogLabel = labels.calendarDialog
    || (isRangeMode ? "בחירת טווח תאריכים עברי" : "בחירת תאריך עברי");

  const closeCalendar = useCallback(() => {
    setShowCalendar(false);
    setShowMonthYearPicker(false);
    setShowGregorianPicker(false);
    requestAnimationFrame(() => {
      returnFocusRef?.current?.focus?.();
    });
  }, [returnFocusRef, setShowCalendar, setShowMonthYearPicker]);

  const emitRange = useCallback((next) => {
    onRangeChange?.({ target: { name, value: next } });
  }, [name, onRangeChange]);

  const initialFocusDay = useMemo(() => {
    const month = currentHDate.getMonth();
    const year = currentHDate.getFullYear();
    if (isRangeMode) {
      const focusIso = rangeEnd || rangeStart;
      if (focusIso) {
        const focusH = new HDate(new Date(`${focusIso}T12:00:00`));
        if (focusH.getMonth() === month && focusH.getFullYear() === year) {
          return focusH.getDate();
        }
      }
    } else {
      const selectedInView =
        selectedHDate.getMonth() === month &&
        selectedHDate.getFullYear() === year
          ? selectedHDate.getDate()
          : null;
      if (selectedInView) return selectedInView;
    }
    const today = new HDate();
    if (today.getMonth() === month && today.getFullYear() === year) {
      return today.getDate();
    }
    return 1;
  }, [currentHDate, isRangeMode, rangeEnd, rangeStart, selectedHDate]);

  useEffect(() => {
    setFocusedDay(initialFocusDay);
  }, [initialFocusDay, showMonthYearPicker, showGregorianPicker]);

  useEffect(() => {
    if (showMonthYearPicker || showGregorianPicker) {
      setPickerTouched(emptyPickerTouched());
    }
  }, [showMonthYearPicker, showGregorianPicker]);

  useEffect(() => {
    if (focusedDay == null) return;
    const el = dayButtonRefs.current[focusedDay];
    el?.focus?.();
  }, [focusedDay, currentHDate, showMonthYearPicker, showGregorianPicker]);

  const startMonthFloor = useMemo(
    () => (rangeStart ? isoToHebrewMonthStart(rangeStart) : null),
    [rangeStart],
  );

  const startPanelHDate = useMemo(() => {
    if ((isStartPanelLocked || isCompleteRangePinned) && startMonthFloor) return startMonthFloor;
    return currentHDate;
  }, [currentHDate, isCompleteRangePinned, isStartPanelLocked, startMonthFloor]);

  const clampEndPanelToFloor = useCallback((hdate) => {
    if (!startMonthFloor) return hdate;
    return compareHebrewMonth(hdate, startMonthFloor) < 0 ? startMonthFloor : hdate;
  }, [startMonthFloor]);

  const endPanelDisplayHDate = useMemo(() => {
    if (!isDualCalendars) return null;
    // Complete range: pin "to" panel on the end month (may equal the start month)
    if (isCompleteRangePinned) {
      return endPanelHDate || isoToHebrewMonthStart(rangeEnd) || addHebrewMonths(currentHDate, 1);
    }
    // Paired mode: always consecutive months
    if (!isStartPanelLocked) {
      return addHebrewMonths(currentHDate, 1);
    }
    // Locked mode: independent "to" panel, default to the month after start
    const fallback = startMonthFloor
      ? addHebrewMonths(startMonthFloor, 1)
      : addHebrewMonths(currentHDate, 1);
    const candidate = endPanelHDate || fallback;
    return clampEndPanelToFloor(candidate);
  }, [
    clampEndPanelToFloor,
    currentHDate,
    endPanelHDate,
    isCompleteRangePinned,
    isDualCalendars,
    isStartPanelLocked,
    rangeEnd,
    startMonthFloor,
  ]);

  const navigateMonths = useCallback((delta) => {
    setTransitionDirection(delta > 0 ? "forward" : "backward");
    if (isCompleteRangePinned) {
      setCompleteRangePinned(false);
      setCurrentHDate(addHebrewMonths(startPanelHDate, delta));
      return;
    }
    if (isStartPanelLocked) {
      setEndPanelHDate((prev) => {
        const base = prev
          || (startMonthFloor ? addHebrewMonths(startMonthFloor, 1) : null)
          || addHebrewMonths(currentHDate, 1);
        return clampEndPanelToFloor(addHebrewMonths(base, delta));
      });
      return;
    }
    setCurrentHDate(addHebrewMonths(currentHDate, delta));
  }, [
    clampEndPanelToFloor,
    currentHDate,
    isCompleteRangePinned,
    isStartPanelLocked,
    setCurrentHDate,
    setTransitionDirection,
    startMonthFloor,
    startPanelHDate,
  ]);

  const lockedStartRef = useRef(null);
  useEffect(() => {
    if (!isDualCalendars) return;
    if (rangeStart && rangeEnd) {
      const startMonth = isoToHebrewMonthStart(rangeStart);
      const endMonth = isoToHebrewMonthStart(rangeEnd);
      if (!startMonth || !endMonth) return;
      setCurrentHDate(startMonth);
      setEndPanelHDate(endMonth);
      setCompleteRangePinned(true);
      lockedStartRef.current = null;
      return;
    }
    setCompleteRangePinned(false);
    if (rangeStart && !rangeEnd) {
      const floor = isoToHebrewMonthStart(rangeStart);
      if (!floor) return;
      setCurrentHDate(floor);
      if (lockedStartRef.current !== rangeStart) {
        lockedStartRef.current = rangeStart;
        setEndPanelHDate(addHebrewMonths(floor, 1));
      }
      return;
    }
    lockedStartRef.current = null;
    setEndPanelHDate(null);
  }, [isDualCalendars, rangeEnd, rangeStart, setCurrentHDate]);

  useEffect(() => {
    const el = calendarBodyRef.current;
    if (!el) return undefined;
    const onWheel = (event) => {
      if (showMonthYearPicker || showGregorianPicker) return;
      event.preventDefault();
      if (event.deltaY > 0) navigateMonths(1);
      else if (event.deltaY < 0) navigateMonths(-1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [navigateMonths, showGregorianPicker, showMonthYearPicker]);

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

  const handleSelectDay = (day, month, year) => {
    if (!day) return;
    const iso = hebrewDayToIso(day, month, year);
    if (isIsoDisabled(iso, minDate, maxDate, isDateDisabled)) return;

    if (isRangeMode) {
      setHoverIso(null);
      // Restart range when complete, or when starting fresh
      if (!rangeStart || (rangeStart && rangeEnd)) {
        emitRange({ start: iso, end: null });
        return;
      }
      let start = rangeStart;
      let end = iso;
      if (end < start) {
        start = iso;
        end = rangeStart;
      }
      emitRange({ start, end });
      closeCalendar();
      return;
    }

    onChange?.({ target: { name, value: iso } });
    closeCalendar();
  };

  const handleSelect = (day) => {
    handleSelectDay(day, currentHDate.getMonth(), currentHDate.getFullYear());
  };

  useEffect(() => {
    if (!isRangeMode || rangeEnd || !rangeStart) {
      setHoverIso(null);
    }
  }, [isRangeMode, rangeEnd, rangeStart]);

  const previewEnd = isRangeMode && rangeStart && !rangeEnd ? hoverIso : null;
  const visualRange = useMemo(() => {
    if (!isRangeMode || !rangeStart) return { start: null, end: null, isPreview: false };
    const end = rangeEnd || previewEnd;
    if (!end) return { start: rangeStart, end: null, isPreview: false };
    if (rangeStart <= end) return { start: rangeStart, end, isPreview: Boolean(previewEnd) };
    return { start: end, end: rangeStart, isPreview: Boolean(previewEnd) };
  }, [isRangeMode, previewEnd, rangeEnd, rangeStart]);

  const buildDaysArray = (hdate) => {
    const firstOfMonth = new HDate(1, hdate.getMonth(), hdate.getFullYear());
    const firstWeekday = firstOfMonth.getDay();
    const daysInMonth = hdate.daysInMonth();
    return Array(firstWeekday).fill(null).concat(
      Array.from({ length: daysInMonth }, (_, i) => i + 1)
    );
  };

  const monthTitle = (hdate) => (
    `${hebrewMonths[hdate.getMonth() - 1]} ${new HDate(1, hdate.getMonth(), hdate.getFullYear()).renderGematriya().split(" ").pop()}`
  );

  const panelMonthCaption = (hdate, panelRole) => {
    const iso = panelRole === "from" ? rangeStart : panelRole === "to" ? rangeEnd : null;
    const date = isoToLocalDate(iso);
    if (date) {
      const selectedH = new HDate(date);
      if (
        selectedH.getMonth() === hdate.getMonth()
        && selectedH.getFullYear() === hdate.getFullYear()
      ) {
        return formatHebrewDate(selectedH);
      }
    }
    return monthTitle(hdate);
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
  // Month/year pickers edit the navigable panel (end panel when start is locked)
  const pickerFocusHDate = (isStartPanelLocked || isCompleteRangePinned) && endPanelDisplayHDate
    ? endPanelDisplayHDate
    : currentHDate;
  const selectableYears = getSelectableYearList(
    pickerFocusHDate.getFullYear(),
    minDate,
    maxDate,
    hebrewYearFromIso,
  );
  const focusGregorian = gregorianDateForHebrewDay(
    1,
    pickerFocusHDate.getMonth(),
    pickerFocusHDate.getFullYear(),
  );
  const selectableGregorianYears = getSelectableYearList(
    focusGregorian.getFullYear(),
    minDate,
    maxDate,
    gregorianYearFromIso,
  );
  const gregorianBarLabel = formatGregorianBarLabel(
    isDualCalendars ? startPanelHDate : currentHDate,
    gregorianMonths,
  );
  const chooseMonthYearLabel = labels.chooseMonthYear || "בחירת חודש ושנה";
  const chooseGregorianMonthYearLabel = labels.chooseGregorianMonthYear || chooseMonthYearLabel;

  const hebrewPickerMonths = hebrewMonths.map((monthName, i) => ({
    id: i + 1,
    label: monthName,
    selected: pickerFocusHDate.getMonth() === i + 1,
  }));
  const hebrewPickerYears = selectableYears.map((year) => ({
    id: year,
    label: new HDate(1, 1, year).renderGematriya().split(" ").pop(),
    selected: pickerFocusHDate.getFullYear() === year,
    dataYear: year,
  }));
  const gregorianPickerMonths = gregorianMonths.map((monthName, monthIndex) => ({
    id: monthIndex,
    label: monthName,
    selected: focusGregorian.getMonth() === monthIndex,
    dataMonth: monthIndex,
  }));
  const gregorianPickerYears = selectableGregorianYears.map((year) => ({
    id: year,
    label: String(year),
    selected: focusGregorian.getFullYear() === year,
    dataYear: year,
  }));

  const applyHebrewMonthYear = (month, year) => {
    const next = new HDate(1, month, year);
    if (isCompleteRangePinned) {
      setCompleteRangePinned(false);
      setCurrentHDate(next);
      return;
    }
    if (isStartPanelLocked) {
      setEndPanelHDate(clampEndPanelToFloor(next));
      return;
    }
    setCurrentHDate(next);
  };

  const applyGregorianMonthYear = (monthIndex, year) => {
    const next = new HDate(new Date(year, monthIndex, 1, 12));
    if (isCompleteRangePinned) {
      setCompleteRangePinned(false);
      setCurrentHDate(new HDate(1, next.getMonth(), next.getFullYear()));
      return;
    }
    if (isStartPanelLocked) {
      setEndPanelHDate(clampEndPanelToFloor(new HDate(1, next.getMonth(), next.getFullYear())));
      return;
    }
    setCurrentHDate(next);
  };

  const openHebrewPicker = () => {
    setShowGregorianPicker(false);
    setShowMonthYearPicker((prev) => !prev);
  };

  const openGregorianPicker = () => {
    setShowMonthYearPicker(false);
    setShowGregorianPicker((prev) => !prev);
  };

  const popupWidth = isDualCalendars
    ? (showGregorian ? 576 : 560)
    : (showGregorian ? 280 : 272);

  const weekdayNames = labels.weekdays?.length === 7 ? labels.weekdays : DEFAULT_WEEKDAY_NAMES;
  const gridGap = showGregorian ? 2 : 3;
  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: gridGap,
    textAlign: "center",
  };

  const sameMonthDualView = Boolean(
    isDualCalendars &&
    startPanelHDate &&
    endPanelDisplayHDate &&
    compareHebrewMonth(startPanelHDate, endPanelDisplayHDate) === 0
  );

  const renderDayCell = (day, cellKey, month, year, isPrimary, panelRole = null) => {
    if (!day) return <div key={cellKey} role="gridcell" />;
    const iso = hebrewDayToIso(day, month, year);
    const dayDisabled = isIsoDisabled(iso, minDate, maxDate, isDateDisabled);
    const dayMeta = resolveDayMeta(iso, markedDates, getDayMeta);
    const gregDate = gregorianDateForHebrewDay(day, month, year);
    const gregorianDay = showGregorian ? gregDate.getDate() : null;
    const hebrewLabel = formatHebrewDate(new HDate(day, month, year));
    const dayAriaLabel = [
      hebrewLabel,
      showGregorian ? formatGregorianFull(gregDate) : null,
      dayMeta?.title || null,
    ].filter(Boolean).join(", ");
    const isSelected = !isRangeMode &&
      selectedHDate.getDate() === day &&
      selectedHDate.getMonth() === month &&
      selectedHDate.getFullYear() === year;
    const isActualRangeStart = isRangeMode && rangeStart === iso;
    const isActualRangeEnd = isRangeMode && rangeEnd === iso;
    const splitSameMonthEndpoints = sameMonthDualView && Boolean(rangeStart && rangeEnd && rangeStart !== rangeEnd);
    const isRangeStart = isActualRangeStart && !(splitSameMonthEndpoints && panelRole === "to");
    const isRangeEnd = isActualRangeEnd && !(splitSameMonthEndpoints && panelRole === "from");
    const isPreviewEndpoint = Boolean(visualRange.isPreview) && previewEnd === iso;
    const isRangeEndpoint = isRangeStart || isRangeEnd;
    const isInRange = isRangeMode && isIsoInRange(iso, visualRange.start, visualRange.end);
    const isPreviewInRange = visualRange.isPreview && isInRange && !isRangeEndpoint;
    const isMarked = Boolean(dayMeta);
    const tabFocus = isPrimary && focusedDay === day ? 0 : -1;
    const dayClassName = [
      "date-picker-day",
      isSelected && "selected",
      dayDisabled && "disabled",
      showGregorian && "rhdp-day-dual",
      isMarked && "marked",
      isInRange && "in-range",
      isPreviewInRange && "in-range-preview",
      isRangeStart && "range-start",
      isRangeEnd && "range-end",
      isPreviewEndpoint && "range-preview-end",
      dayMeta?.className,
    ].filter(Boolean).join(" ");

    let backgroundColor = "var(--rhdp-surface, #ffffff)";
    let color = "var(--rhdp-text, #444)";
    if (dayDisabled) {
      backgroundColor = "var(--rhdp-disabled-bg, #f3f4f6)";
      color = "var(--rhdp-disabled-text, #9ca3af)";
    } else if (isSelected || isRangeEndpoint) {
      backgroundColor = isRangeEndpoint
        ? "var(--rhdp-range-endpoint, var(--rhdp-primary, #4da6ff))"
        : "var(--rhdp-primary, #4da6ff)";
      color = "var(--rhdp-on-primary, #ffffff)";
    } else if (isPreviewEndpoint) {
      backgroundColor = "var(--rhdp-range-endpoint, var(--rhdp-primary, #4da6ff))";
      color = "var(--rhdp-on-primary, #ffffff)";
    } else if (isInRange) {
      backgroundColor = visualRange.isPreview
        ? "var(--rhdp-range-preview, rgba(77, 166, 255, 0.14))"
        : "var(--rhdp-range, rgba(77, 166, 255, 0.22))";
    } else if (isMarked) {
      backgroundColor = "var(--rhdp-marked, rgba(77, 166, 255, 0.12))";
    }

    return (
      <button
        key={cellKey}
        type="button"
        ref={(el) => {
          if (el && isPrimary) dayButtonRefs.current[day] = el;
        }}
        role="gridcell"
        disabled={dayDisabled}
        aria-disabled={dayDisabled}
        tabIndex={dayDisabled ? -1 : tabFocus}
        aria-selected={isSelected || isRangeEndpoint}
        aria-label={dayAriaLabel}
        onKeyDown={(event) => isPrimary && !dayDisabled && handleDayKeyDown(event, day)}
        onClick={() => handleSelectDay(day, month, year)}
        onFocus={() => isPrimary && setFocusedDay(day)}
        onMouseEnter={() => {
          if (isRangeMode && rangeStart && !rangeEnd && !dayDisabled) {
            setHoverIso(iso);
          }
        }}
        onMouseLeave={() => {
          if (hoverIso === iso) setHoverIso(null);
        }}
        className={dayClassName}
        style={{
          position: "relative",
          minWidth: showGregorian ? 34 : 32,
          minHeight: showGregorian ? 34 : 32,
          backgroundColor,
          color,
          borderRadius: 8,
          fontSize: 14,
          cursor: dayDisabled ? "not-allowed" : "pointer",
          padding: showGregorian ? 0 : 6,
          transition: "border .15s,background .15s,color .15s",
          boxSizing: "border-box",
          margin: 0,
          opacity: isPreviewEndpoint ? 0.85 : undefined,
          borderColor: isMarked && !isSelected && !isRangeEndpoint
            ? "var(--rhdp-marked-badge, var(--rhdp-primary, #4da6ff))"
            : undefined,
        }}
      >
        {dayMeta?.badge != null && dayMeta.badge !== "" && (
          <span className="rhdp-day-badge" aria-hidden="true">{dayMeta.badge}</span>
        )}
        {dayMeta?.title ? (
          <span className="rhdp-day-tooltip" role="tooltip">{dayMeta.title}</span>
        ) : null}
        <span className={showGregorian ? "rhdp-hebrew-day" : undefined} aria-hidden="true">
          {hebrewNumber(day)}
        </span>
        {showGregorian && (
          <span className="rhdp-gregorian-day" aria-hidden="true">{gregorianDay}</span>
        )}
      </button>
    );
  };

  const renderMonthGrid = (hdate, {
    isPrimary = true,
    showPanelTitle = false,
    panelLabel = null,
    locked = false,
    panelRole = null,
  } = {}) => {
    const month = hdate.getMonth();
    const year = hdate.getFullYear();
    const weekRows = chunkWeeks(buildDaysArray(hdate));
    return (
      <div
        className={[
          "rhdp-month-panel",
          isDualCalendars && "rhdp-month-panel-dual",
          locked && "rhdp-month-panel-locked",
        ].filter(Boolean).join(" ")}
      >
        {showPanelTitle && (
          <div className="rhdp-month-panel-title" aria-hidden="true">
            {panelLabel ? <span className="rhdp-range-panel-label">{panelLabel}</span> : null}
            <span>{panelMonthCaption(hdate, panelRole)}</span>
          </div>
        )}
        <div
          key={hdate.toString()}
          role="grid"
          aria-label={labels.dayGrid || "ימי החודש"}
          className={`calendar-days ${isPrimary ? (transitionDirection === "forward" ? "slide-right" : "slide-left") : ""}`}
          style={{ display: "flex", flexDirection: "column", gap: gridGap }}
        >
          <div role="row" style={rowStyle}>
            {daysOfWeek.map((d, idx) => (
              <div
                key={d}
                role="columnheader"
                className="rhdp-weekday"
                aria-label={weekdayNames[idx]}
                style={{ fontWeight: "bold", color: "var(--rhdp-primary, #4da6ff)" }}
              >
                <span aria-hidden="true">{d}</span>
              </div>
            ))}
          </div>
          {weekRows.map((week, rowIndex) => (
            <div key={`week-${rowIndex}`} role="row" style={rowStyle}>
              {week.map((day, colIndex) => renderDayCell(
                day,
                `d-${rowIndex}-${colIndex}`,
                month,
                year,
                isPrimary,
                panelRole,
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const hebrewMonthActionLabel = labels.chooseMonthYear || "בחירת חודש ושנה";
  const dualHeaderTitle = isDualCalendars && endPanelDisplayHDate
    ? `${monthTitle(startPanelHDate)} – ${monthTitle(endPanelDisplayHDate)}`
    : monthTitle(currentHDate);
  const hebrewMonthButtonLabel = isDualCalendars && endPanelDisplayHDate
    ? `${dualHeaderTitle}, ${hebrewMonthActionLabel}`
    : `${monthTitle(currentHDate)}, ${hebrewMonthActionLabel}`;
  const gregorianMonthButtonLabel = `${gregorianBarLabel}, ${chooseGregorianMonthYearLabel}`;
  const monthLiveLabel = dualHeaderTitle;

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
        className={[
          "rhdp-popup",
          "calendar-popup",
          showGregorian && "rhdp-popup-gregorian",
          isDualCalendars && "rhdp-popup-dual",
          popupClassName,
        ].filter(Boolean).join(" ")}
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
          width: popupWidth,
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
              aria-label={hebrewMonthButtonLabel}
            >
              <span aria-hidden="true">{dualHeaderTitle}</span>
              <FaCaretDown aria-hidden="true" />
            </button>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className="arrowBtn icon-tooltip"
                aria-label={labels.nextMonth || "חודש הבא"}
                onClick={() => navigateMonths(1)}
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
                onClick={() => navigateMonths(-1)}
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
              aria-label={gregorianMonthButtonLabel}
            >
              <span aria-hidden="true">{gregorianBarLabel}</span>
              <FaCaretDown aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="rhdp-sr-only" aria-live="polite" aria-atomic="true">
          {monthLiveLabel}
        </div>

        <div ref={calendarBodyRef} className="rhdp-calendar-body">
          {showMonthYearPicker && (
            <MonthYearPickerOverlay
              ariaLabel={chooseMonthYearLabel}
              months={hebrewPickerMonths}
              years={hebrewPickerYears}
              yearColumnRef={yearScrollRef}
              onSelectMonth={(month) => {
                applyHebrewMonthYear(month, pickerFocusHDate.getFullYear());
              }}
              onSelectYear={(year) => {
                applyHebrewMonthYear(pickerFocusHDate.getMonth(), year);
              }}
              onClose={() => setShowMonthYearPicker(false)}
              onTouchedChange={setPickerTouched}
            />
          )}

          {showGregorianPicker && (
            <MonthYearPickerOverlay
              ariaLabel={chooseGregorianMonthYearLabel}
              months={gregorianPickerMonths}
              years={gregorianPickerYears}
              monthColumnRef={gregorianMonthScrollRef}
              yearColumnRef={gregorianYearScrollRef}
              onSelectMonth={(monthIndex) => {
                applyGregorianMonthYear(monthIndex, focusGregorian.getFullYear());
              }}
              onSelectYear={(year) => {
                applyGregorianMonthYear(focusGregorian.getMonth(), year);
              }}
              onClose={() => setShowGregorianPicker(false)}
              onTouchedChange={setPickerTouched}
            />
          )}

          {isDualCalendars && endPanelDisplayHDate ? (
            <div className="rhdp-dual-months">
              {renderMonthGrid(startPanelHDate, {
                isPrimary: true,
                showPanelTitle: true,
                panelLabel: rangeFromLabel,
                locked: isFromPanelLocked,
                panelRole: "from",
              })}
              {renderMonthGrid(endPanelDisplayHDate, {
                isPrimary: false,
                showPanelTitle: true,
                panelLabel: rangeToLabel,
                locked: false,
                panelRole: "to",
              })}
            </div>
          ) : (
            renderMonthGrid(currentHDate, { isPrimary: true, showPanelTitle: false })
          )}
        </div>

        <div className="rhdp-footer-actions">
          <button
            type="button"
            className="rhdp-footer-btn"
            disabled={todayBlocked}
            onClick={() => {
              setCurrentHDate(todayHDate);
              if (todayBlocked) return;
              if (isRangeMode) {
                if (!rangeStart || (rangeStart && rangeEnd)) {
                  emitRange({ start: todayIso, end: null });
                  return;
                }
                let start = rangeStart;
                let end = todayIso;
                if (end < start) {
                  start = todayIso;
                  end = rangeStart;
                }
                emitRange({ start, end });
                closeCalendar();
                return;
              }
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
                if (isRangeMode) {
                  emitRange({ start: null, end: null });
                } else {
                  onChange?.({ target: { name, value: "" } });
                }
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