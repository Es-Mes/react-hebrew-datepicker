import { parseIsoDate } from "./dateUtils";

export const DATE_INPUT_MAX_DIGITS = 8;
const MASK_SLOTS = ["D", "D", "/", "M", "M", "/", "Y", "Y", "Y", "Y"];

/** Keep up to 8 digits (DDMMYYYY). */
export const extractDateDigits = (text) => (
  String(text ?? "").replace(/\D/g, "").slice(0, DATE_INPUT_MAX_DIGITS)
);

const dayTensDigit = (d) => d >= 0 && d <= 3;
const monthTensDigit = (d) => d === 0 || d === 1;

/** Whether `digit` may be appended to partial DDMMYYYY `digits`. */
export const canAppendDateDigit = (digits, digitChar) => {
  const d = parseInt(digitChar, 10);
  if (Number.isNaN(d)) return false;
  const len = digits.length + 1;
  const next = digits + digitChar;

  if (len === 1) {
    return dayTensDigit(d);
  }
  if (len === 2) {
    const day = parseInt(next.slice(0, 2), 10);
    return day >= 1 && day <= 31;
  }
  if (len === 3) {
    return monthTensDigit(d);
  }
  if (len === 4) {
    const month = parseInt(next.slice(2, 4), 10);
    return month >= 1 && month <= 12;
  }
  if (len >= 5 && len <= 7) {
    return true;
  }
  if (len === 8) {
    const day = parseInt(next.slice(0, 2), 10);
    const month = parseInt(next.slice(2, 4), 10);
    const year = parseInt(next.slice(4, 8), 10);
    return year >= 1 && isoFromParts(day, month, year) !== null;
  }
  return false;
};

/** Build longest valid DDMMYYYY prefix from a digit string. */
export const normalizeDateDigits = (rawDigits) => {
  let result = "";
  for (const ch of rawDigits) {
    if (!canAppendDateDigit(result, ch)) break;
    result += ch;
  }
  return result.slice(0, DATE_INPUT_MAX_DIGITS);
};

/**
 * Formats digit stream as DD/MM/YYYY; inserts "/" after day and month (no manual slashes).
 */
export const formatDdMmYyyyInput = (digits) => {
  if (!digits.length) return "";
  if (digits.length <= 2) {
    return digits.length === 2 ? `${digits}/` : digits;
  }
  const day = digits.slice(0, 2);
  const monthPart = digits.slice(2, 4);
  if (digits.length <= 4) {
    return digits.length === 4 ? `${day}/${monthPart}/` : `${day}/${monthPart}`;
  }
  const year = digits.slice(4, 8);
  return `${day}/${monthPart}/${year}`;
};

/** Suffix of the mask template not yet filled (e.g. "D/MM/YYYY" or "MM/YYYY"). */
export const getMaskGhostSuffix = (digits) => {
  let digitIndex = 0;
  let startAt = -1;
  for (let i = 0; i < MASK_SLOTS.length; i++) {
    const slot = MASK_SLOTS[i];
    if (slot === "D" || slot === "M" || slot === "Y") {
      if (digitIndex < digits.length) {
        digitIndex++;
      } else if (startAt === -1) {
        startAt = i;
      }
    }
  }
  if (startAt === -1) return "";
  return MASK_SLOTS.slice(startAt).join("");
};

export const isoFromParts = (day, month, year) => {
  const g = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (Number.isNaN(g.getTime())) return null;
  if (g.getFullYear() !== year || g.getMonth() !== month - 1 || g.getDate() !== day) return null;
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
};

/** Parse 8 digit stream to ISO. */
export const parseDigitsToIso = (digits) => {
  if (digits.length !== DATE_INPUT_MAX_DIGITS) return null;
  const day = parseInt(digits.slice(0, 2), 10);
  const month = parseInt(digits.slice(2, 4), 10);
  const year = parseInt(digits.slice(4, 8), 10);
  return isoFromParts(day, month, year);
};

/** Parse DD/MM/YYYY (full 8 digits). Returns ISO or null. */
export const parseDdMmYyyyToIso = (text) => parseDigitsToIso(extractDateDigits(text));

export const isoToDraftDigits = (iso) => {
  const valid = parseIsoDate(iso);
  if (!valid) return "";
  const [y, m, d] = valid.split("-");
  return `${d}${m}${y}`;
};

export const isoToDdMmYyyyEdit = (iso) => formatDdMmYyyyInput(isoToDraftDigits(iso));

/** DD/MM/YYYY keyboard entry; also accepts pasted ISO YYYY-MM-DD. */
export const parseTypedGregorianDate = (text) => {
  const fromMask = parseDdMmYyyyToIso(text);
  if (fromMask) return fromMask;
  return parseIsoDate(text);
};