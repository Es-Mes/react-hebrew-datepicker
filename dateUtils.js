import { HDate } from "@hebcal/core";

export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const hebrewDayToIso = (day, month, year) => {
  const hdate = new HDate(day, month, year);
  return hdate.greg().toISOString().slice(0, 10);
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