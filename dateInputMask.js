import { parseIsoDate } from "./dateUtils";

export const DATE_INPUT_MAX_DIGITS = 8;

/** Keep up to 8 digits (DDMMYYYY). */
export const extractDateDigits = (text) => (
  String(text ?? "").replace(/\D/g, "").slice(0, DATE_INPUT_MAX_DIGITS)
);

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

const isoFromParts = (day, month, year) => {
  const y = year;
  const m = month;
  const d = day;
  const g = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (Number.isNaN(g.getTime())) return null;
  if (g.getFullYear() !== y || g.getMonth() !== m - 1 || g.getDate() !== d) return null;
  const mm = String(m).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
};

/** Parse DD/MM/YYYY (full 8 digits). Returns ISO or null. */
export const parseDdMmYyyyToIso = (text) => {
  const digits = extractDateDigits(text);
  if (digits.length !== DATE_INPUT_MAX_DIGITS) return null;
  const day = parseInt(digits.slice(0, 2), 10);
  const month = parseInt(digits.slice(2, 4), 10);
  const year = parseInt(digits.slice(4, 8), 10);
  return isoFromParts(day, month, year);
};

export const isoToDdMmYyyyEdit = (iso) => {
  const valid = parseIsoDate(iso);
  if (!valid) return "";
  const [y, m, d] = valid.split("-");
  return formatDdMmYyyyInput(`${d}${m}${y}`);
};

/** DD/MM/YYYY keyboard entry; also accepts pasted ISO YYYY-MM-DD. */
export const parseTypedGregorianDate = (text) => {
  const fromMask = parseDdMmYyyyToIso(text);
  if (fromMask) return fromMask;
  return parseIsoDate(text);
};