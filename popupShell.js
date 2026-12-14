const POPUP_WIDTH = 272;
const GREGORIAN_POPUP_WIDTH = 280;
const DUAL_POPUP_WIDTH = 560;
const DUAL_GREGORIAN_POPUP_WIDTH = 576;
const POPUP_GAP = 8;
const VIEWPORT_MARGIN = 8;
const MAX_POPUP_HEIGHT = 520;
const FALLBACK_POPUP_HEIGHT = 360;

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
  "--rhdp-marked",
  "--rhdp-marked-badge",
  "--rhdp-range",
  "--rhdp-range-endpoint",
  "--rhdp-range-preview",
  "--rhdp-tooltip-bg",
  "--rhdp-tooltip-text",
];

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

export {
  POPUP_WIDTH,
  GREGORIAN_POPUP_WIDTH,
  DUAL_POPUP_WIDTH,
  DUAL_GREGORIAN_POPUP_WIDTH,
  THEME_VARS,
  readThemeVars,
  computeCalendarPosition,
};
