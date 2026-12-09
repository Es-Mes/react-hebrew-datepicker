import { parseIsoDate } from "./dateUtils";

export const DATE_INPUT_MAX_DIGITS = 8;
const MASK_SLOTS = ["D", "D", "/", "M", "M", "/", "Y", "Y", "Y", "Y"];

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

const isoFromParts = (day, month, year) => {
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