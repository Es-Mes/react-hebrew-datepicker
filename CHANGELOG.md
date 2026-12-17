# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.1] - 2026-12-17

### Changed
- Dual range calendars (`calendars={2}`): after choosing start, the **from** panel locks on that month; arrows/wheel/month pickers move only the **to** panel (not before the start month). Same-month ranges allowed.
- Dual panels labeled `מ־` / `עד־` (`labels.rangeFrom` / `labels.rangeTo`), with larger pill tags
- After a date is chosen, the caption under each dual-panel tag includes the selected day (for example `ז טבת תשפ״ז`)
- Reopening either picker returns to the selected date; a complete dual range reopens on the start and end months
- A complete same-month range shows that month on both panels: start emphasized on the from side, end on the to side

## [1.3.0] - 2026-12-14

### Added
- `markedDates` and `getDayMeta` on `HebrewDatePicker` / `CalendarPopup` — optional day badge, className, and title (styled black tooltip via `--rhdp-tooltip-bg` / `--rhdp-tooltip-text`)
- `HebrewDateRangePicker` — single field + range selection with keyboard mask `DD/MM/YYYY – DD/MM/YYYY`
- `calendars={1|2}` on the range picker (default `2` side-by-side months); hover preview after choosing start; field shows `start – …` immediately
- Shared calendar core (`selectionMode` on `CalendarPopup`) and `popupShell` helpers for portal positioning / theme vars
- CSS variables: `--rhdp-marked`, `--rhdp-marked-badge`, `--rhdp-range`, `--rhdp-range-endpoint`, `--rhdp-range-preview`, `--rhdp-tooltip-bg`, `--rhdp-tooltip-text`
- `ariaInvalid` / `ariaDescribedBy` on single and range pickers (forwarded to the focusable input)
- Accessibility: month/year controls announce current value; full day labels (Hebrew + Gregorian); full weekday names; `aria-pressed` in month/year lists; polite live region on month change; `role="row"` in the day grid
- `labels.weekdays` for custom accessible weekday names
- Demo refresh for marked days, range picker, and layout polish; README / TypeScript updates

### Changed
- Version bump minor (additive API only; existing `HebrewDatePicker` props unchanged)

## [1.2.1] - 2026-12-10

### Fixed
- Keyboard edit mode uses a stable input shell so the calendar button does not overlap the field and borders do not double-stack in host layouts

## [1.2.0] - 2026-12-09

### Added
- Mouse-wheel month navigation on the day grid
- Hebrew and Gregorian month/year pickers stay open until both month and year are chosen
- Keyboard date entry with `DD/MM/YYYY` mask, live template hint, and validation while typing
- Accessibility: `aria-label` on calendar and month controls, dialog focus trap, arrow keys on days, `Enter` / `Escape`, `ArrowDown` opens calendar
- New `labels` keys: `placeholderKeyboard`, `openCalendar`, `chooseMonthYear`, `chooseGregorianMonthYear`, `calendarDialog`, `dayGrid`
- Shared `MonthYearPicker` overlay for Hebrew and Gregorian pickers
- `dateUtils.js`, `dateInputMask.js` for ISO conversion and masked input

### Changed
- Input is editable (no longer `readOnly`); displayed value stays Hebrew when not focused
- README and demo highlight 1.2 keyboard and accessibility features

### Fixed
- Hebrew day → ISO uses local calendar dates (no off-by-one from `toISOString` UTC)
- Day selection and «Today» match the chosen Hebrew date
- `hebrewDayToIso` used wrong day index (`day + 1`)
- Backspace works in the date mask; refocus selects all for quick replacement
- Mask ghost hidden when the date is complete

## [1.1.3] - 2026-09-17

### Added
- `id` — optional id on the focusable input, for an external `<label htmlFor>`
- `allowClear` — optional; default `true`. When `false`, the clear action is hidden and cannot empty the value

## [1.1.2] - 2026-09-15

### Changed
- Compact Hebrew and combined Gregorian calendars
- Popup stays in the viewport: it still flips above or below the field, and the day grid scrolls when space is tight

## [1.1.1] - 2026-09-07

### Fixed
- Today now uses the same date conversion as a day click, so it no longer selects yesterday
- Selected day keeps a primary background so Hebrew and Gregorian numbers stay visible

## [1.1.0] - 2026-09-07

### Added
- `showGregorian` — optional Hebrew + Gregorian overlay (day numbers and a Gregorian month/year bar). **Default `false`** so existing calendars keep the 1.0 look
- `disabled` — lock the field without opening the calendar
- `minDate` / `maxDate` — block dates in the grid; year lists follow the range
- `isDateDisabled` — custom per-day blocking
- `labels` — override UI strings (`placeholder`, `today`, `clear`, `nextMonth`, `prevMonth`, `gregorianMonths`)
- `className` / `popupClassName` and CSS variables (`--rhdp-primary`, `--rhdp-surface`, …)
- `label={null}` hides the built-in label
- `dir` and `defaultValue` are now documented in TypeScript types
- Local `npm run demo:watch` (Rollup watch + Vite together)

### Changed
- Calendar flips above the field when there is not enough room below
- Month/year pickers overlay the day grid (no taller popup)
- Portal popups inherit `dir` (RTL month title on the right by default)
- Today / Clear are solid accent buttons instead of underlined links

### Fixed
- Hover on month/year lists no longer paints the entire column

## [1.0.0] - 2025-07-20

### Added
- Initial release of React Hebrew DatePicker
- Hebrew calendar date picker with Gregorian conversion
- Support for Hebrew months and years display
- Month/year picker functionality
- Smooth animations and transitions
- Portal rendering support
- TypeScript definitions
- RTL (Right-to-Left) layout support
- Responsive design for mobile and desktop
- CSS custom properties for theming
- Integration with @hebcal/core for accurate Hebrew calendar calculations

### Features
- ✅ Hebrew date display with proper formatting
- ✅ Gregorian to Hebrew date conversion
- ✅ Hebrew to Gregorian date conversion
- ✅ Month navigation with animations
- ✅ Year selection dropdown
- ✅ "Today" and "Clear" buttons
- ✅ Keyboard and mouse interaction
- ✅ Form integration support
- ✅ Customizable styling
- ✅ Portal rendering option

### Dependencies
- React >= 16.8.0
- @hebcal/core ^5.4.0
- react-icons ^4.12.0

### Browser Support
- Chrome >= 60
- Firefox >= 60
- Safari >= 12
- Edge >= 79

---

## Future Releases / שחרורים עתידיים

### Planned
- [ ] Date range picker
- [ ] Keyboard navigation improvements
- [ ] Holiday highlighting
- [ ] Accessibility pass
