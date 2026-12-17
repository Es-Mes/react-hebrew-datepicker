import { HDate } from "@hebcal/core";

export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** ISO calendar date from a local Gregorian Date (avoids UTC shift from toISOString). */
export const gregDateToLocalIso = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const isoToLocalDate = (iso) => {
  if (!iso || !ISO_DATE_RE.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return date;
};

export const hebrewDayToIso = (day, month, year) => {
  const hdate = new HDate(day, month, year);
  return gregDateToLocalIso(hdate.greg());
};

export const isIsoDisabled = (iso, minDate, maxDate, isDateDisabled) => {
  if (!iso) return false;
  if (minDate && iso < minDate) return true;
  if (maxDate && iso > maxDate) return true;
  if (isDateDisabled?.(iso)) return true;
  return false;
};

export const parseIsoDate = (text) => {
  const trimmed = text.trim();
  if (!ISO_DATE_RE.test(trimmed)) return null;
  const [y, m, d] = trimmed.split("-").map(Number);
  const g = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (Number.isNaN(g.getTime())) return null;
  if (g.getFullYear() !== y || g.getMonth() !== m - 1 || g.getDate() !== d) return null;
  return trimmed;
};

/** Compare Hebrew dates by year/month only (−1 / 0 / 1). */
export const compareHebrewMonth = (a, b) => {
  if (a.getFullYear() !== b.getFullYear()) return a.getFullYear() - b.getFullYear();
  return a.getMonth() - b.getMonth();
};

/** First day of the Hebrew month for an ISO date. */
export const isoToHebrewMonthStart = (iso) => {
  const date = isoToLocalDate(iso);
  if (!date) return null;
  const h = new HDate(date);
  return new HDate(1, h.getMonth(), h.getFullYear());
};

export const addHebrewMonths = (hdate, offset) => {
  let month = hdate.getMonth();
  let year = hdate.getFullYear();
  for (let i = 0; i < Math.abs(offset); i++) {
    if (offset > 0) {
      month++;
      if (month === 7) year++;
      if (month > 13 || (!hdate.isLeapYear() && month > 12)) month = 1;
    } else {
      month--;
      if (month < 1) month = hdate.isLeapYear() ? 13 : 12;
      if (month === 6) year--;
    }
  }
  return new HDate(1, month, year);
};

export const moveHebrewDay = (day, month, year, delta) => {
  const h = new HDate(day, month, year);
  const g = h.greg();
  g.setDate(g.getDate() + delta);
  const nh = new HDate(g);
  return {
    day: nh.getDate(),
    month: nh.getMonth(),
    year: nh.getFullYear(),
  };
};

/** Merge markedDates map with getDayMeta; getDayMeta fields win on overlap. */
export const resolveDayMeta = (iso, markedDates, getDayMeta) => {
  if (!iso) return undefined;
  const fromMap = markedDates?.[iso];
  const fromFn = getDayMeta?.(iso);
  if (!fromMap && !fromFn) return undefined;
  if (!fromMap) return fromFn;
  if (!fromFn) return fromMap;
  return { ...fromMap, ...fromFn };
};

export const isIsoInRange = (iso, start, end) => {
  if (!iso || !start || !end) return false;
  return iso >= start && iso <= end;
};

/** Ensure start <= end when both present; empty strings become null. */
export const normalizeRangeValue = (value) => {
  const start = value?.start || null;
  const end = value?.end || null;
  if (start && end && end < start) {
    return { start: end, end: start };
  }
  return { start, end };
};

const HEBREW_MONTHS = [
  "ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול",
  "תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר א׳", "אדר ב׳",
];

export const hebrewNumber = (num) => {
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

export const formatHebrewDate = (hdate) => {
  try {
    const day = hdate.getDate();
    let monthIndex = hdate.getMonth() - 1;
    if (monthIndex === 11 && !hdate.isLeapYear()) monthIndex = 11;
    else if (monthIndex === 12 && !hdate.isLeapYear()) monthIndex = 11;
    const month = HEBREW_MONTHS[monthIndex] || "";
    const year = hdate.renderGematriya().split(" ").pop();
    return `${hebrewNumber(day)} ${month} ${year}`;
  } catch (e) {
    console.error("Error formatting Hebrew date:", e);
    return "שגיאה בתאריך";
  }
};

export const formatHebrewRangeDisplay = (startIso, endIso, separator = " – ") => {
  const startDate = isoToLocalDate(startIso);
  const endDate = isoToLocalDate(endIso);
  if (!startDate && !endDate) return "";
  const startLabel = startDate ? formatHebrewDate(new HDate(startDate)) : "…";
  const endLabel = endDate ? formatHebrewDate(new HDate(endDate)) : "…";
  // After first pick, show "start – …" so the field updates immediately
  if (startDate && !endDate) return `${startLabel}${separator}…`;
  if (!startDate && endDate) return `…${separator}${endLabel}`;
  return `${startLabel}${separator}${endLabel}`;
};