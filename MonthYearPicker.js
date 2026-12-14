import React from "react";

export const emptyPickerTouched = () => ({ month: false, year: false });

export const mergePickerTouch = (prev, axis) => ({ ...prev, [axis]: true });

export const isPickerComplete = (touched) => touched.month && touched.year;

export const getSelectableYearList = (currentYear, minDate, maxDate, yearFromIso) => {
  if (!minDate && !maxDate) {
    return Array.from({ length: 60 }, (_, i) => currentYear - 30 + i);
  }
  const minYear = minDate ? yearFromIso(minDate) : currentYear - 30;
  const maxYear = maxDate ? yearFromIso(maxDate) : currentYear + 30;
  const years = [];
  for (let year = minYear; year <= maxYear; year++) {
    years.push(year);
  }
  return years;
};

export const pickerItemStyle = (selected) => ({
  padding: 6,
  cursor: "pointer",
  color: selected ? "var(--rhdp-on-primary, white)" : "var(--rhdp-muted, #333)",
  backgroundColor: selected ? "var(--rhdp-primary, #4da6ff)" : "transparent",
  borderRadius: 6,
  border: "none",
  width: "100%",
  textAlign: "inherit",
  font: "inherit",
});

const MonthYearPickerOverlay = ({
  ariaLabel,
  months,
  years,
  monthColumnRef,
  yearColumnRef,
  onSelectMonth,
  onSelectYear,
  onClose,
  onTouchedChange,
}) => {
  const pickMonth = (monthId) => {
    onSelectMonth(monthId);
    onTouchedChange((prev) => {
      const next = mergePickerTouch(prev, "month");
      if (isPickerComplete(next)) onClose();
      return next;
    });
  };

  const pickYear = (yearId) => {
    onSelectYear(yearId);
    onTouchedChange((prev) => {
      const next = mergePickerTouch(prev, "year");
      if (isPickerComplete(next)) onClose();
      return next;
    });
  };

  return (
    <div className="month-year-picker rhdp-month-year-overlay" role="group" aria-label={ariaLabel}>
      <div ref={monthColumnRef} className="rhdp-month-year-column" style={{ direction: "rtl" }}>
        {months.map((month) => (
          <button
            key={month.id}
            type="button"
            data-month={month.dataMonth}
            className="rhdp-picker-item"
            aria-pressed={Boolean(month.selected)}
            onClick={() => pickMonth(month.id)}
            style={pickerItemStyle(month.selected)}
          >
            {month.label}
          </button>
        ))}
      </div>
      <div ref={yearColumnRef} className="rhdp-month-year-column" style={{ direction: "rtl" }}>
        {years.map((year) => (
          <button
            key={year.id}
            type="button"
            data-year={year.dataYear ?? year.id}
            className="rhdp-picker-item"
            aria-pressed={Boolean(year.selected)}
            onClick={() => pickYear(year.id)}
            style={pickerItemStyle(year.selected)}
          >
            {year.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default MonthYearPickerOverlay;