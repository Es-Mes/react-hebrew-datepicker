# React Hebrew DatePicker / בוחר תאריכים עברי

A beautiful and functional Hebrew date picker component for React with full Hebrew calendar support and Gregorian conversion.

קומפוננטה יפה ופונקציונלית לבחירת תאריכים עבריים ב-React עם תמיכה מלאה בלוח העברי והמרה ללוח הגרגוריאני.

[npm](https://www.npmjs.com/package/react-hebrew-datepicker) · [GitHub](https://github.com/Es-Mes/react-hebrew-datepicker) · [MIT License](https://opensource.org/licenses/MIT) · [Live demo](https://es-mes.github.io/react-hebrew-datepicker/)

## Demo / דמו

🚀 **[Try the Live Demo / נסו את הדמו החי](https://es-mes.github.io/react-hebrew-datepicker/)**


| | |
|:---:|:---:|
| <img src="https://raw.githubusercontent.com/Es-Mes/react-hebrew-datepicker/main/screenshots/demo.gif" alt="Hebrew DatePicker Demo" width="330" /> | <img src="https://raw.githubusercontent.com/Es-Mes/react-hebrew-datepicker/main/screenshots/show-gregorian.png" alt="Shared Hebrew + Gregorian calendar" width="330" /> |


*New in 1.3: date range picker + marked days · 1.3.1: dual-range from/to panels · 1.2: keyboard + a11y · 1.1: `showGregorian`*

## New in 1.3 / חדש ב־1.3

**Date range picker** and **marked days** on the same Hebrew calendar core (no API break for existing `HebrewDatePicker` usage).

**בורר טווח תאריכים** ו**ימים מסומנים** על אותה ליבת לוח — בלי שבירת API קיים.

### Date range picker / בורר טווח תאריכים

One field showing `start – …` after the first pick, then `start – end`. Default **two months side by side** (`calendars={2}`); use `calendars={1}` for a single month. In dual mode (RTL): **from** on the right, **to** on the left. After start is chosen, the from-panel locks and only the to-panel navigates (not before the start month). Reopening the calendar returns to the selected dates. Under the from/to tags, the caption shows the chosen day once it is selected (for example `ז טבת תשפ״ז`). Hover previews the range; second click confirms end. Keyboard: `DD/MM/YYYY – DD/MM/YYYY`.

שדה אחד. ברירת מחדל: **שני לוחות** (`calendars={2}`; אפשר `1`). ב־RTL: **מ־** בימין, **עד־** בשמאל. אחרי התחלה — מ־ ננעל ורק עד־ גולל. בפתיחה מחדש הלוח חוזר לתאריכים שנבחרו, ומתחת לתגיות מופיע גם היום שנבחר. הובר לטווח; לחיצה שנייה סוגרת.

```jsx
import HebrewDatePicker, { HebrewDateRangePicker } from 'react-hebrew-datepicker';

const [range, setRange] = useState({ start: null, end: null });

<HebrewDateRangePicker
  name="campaignRange"
  value={range}
  onChange={(e) => setRange(e.target.value)} // { start, end } ISO or null
  calendars={2} // or 1
  showGregorian
  usePortal
/>
```

### Marked days / ימים מסומנים

`badge` is a short corner label (numbers, initials, emoji). Use `title` for the full tooltip text.

`badge` = תגית קצרה בפינת התא; `title` = טקסט מלא ב־tooltip.

**Campaign days / ימי מבצע:**

```jsx
<HebrewDatePicker
  name="campaignDay"
  value={date}
  onChange={(e) => setDate(e.target.value)}
  showGregorian
  markedDates={{
    '2026-03-15': { badge: '1', title: 'יום 1 במבצע' },
    '2026-03-16': { badge: '2', title: 'יום 2 במבצע' },
    '2026-03-17': { badge: '3', title: 'יום 3 במבצע' },
  }}
/>
```

**Birthday (short badge + full title) / יום הולדת:**

```jsx
markedDates={{
  '2026-04-12': { badge: '🎂', title: 'יום הולדת' },
}}
```

Or compute meta dynamically with `getDayMeta={(iso) => ...}`. When both are set, `getDayMeta` fields win on overlap.

CSS variables: `--rhdp-marked`, `--rhdp-marked-badge`, `--rhdp-range`, `--rhdp-range-endpoint`, `--rhdp-range-preview`, `--rhdp-tooltip-bg`, `--rhdp-tooltip-text`.

Marked-day `title` shows as a rounded black tooltip with white text (not the browser default).

## New in 1.2 / חדש ב־1.2

**Keyboard + accessibility** from 1.2 remain recommended for forms.  
**מקלדת ונגישות** מ־1.2 נשארות מומלצות לטפסים.

- **Mouse wheel** — scroll the day grid to move to the previous / next Hebrew month.
- **Month + year picker** (Hebrew header and Gregorian bar) — stays open until **both** month and year are chosen; also closes on outside click or `Escape`.
- **Keyboard date entry** — type **day → month → year** (`DD/MM/YYYY`); slashes are added automatically; invalid days/months/dates are blocked while typing; on blur the value is stored as ISO; Hebrew display when not focused; refocusing selects the current value so the next key replaces it.
- **Accessibility** — named icon and month buttons; dialog with focus trap; arrow keys between days; `Enter` to select; `Escape` to close and restore focus; `ArrowDown` on the field opens the calendar.
- **Correct local dates** — Hebrew day selection and «Today» no longer shift by timezone when converting to ISO.

### Keyboard entry / הקלדה מהמקלדת

1. Tab or click into the field (display shows Hebrew; edit mode uses `DD/MM/YYYY` with a live mask).
2. Type digits only, e.g. `12042026` → `12/04/2026`.
3. Press `Enter` or leave the field — `onChange` receives ISO `YYYY-MM-DD`.
4. Open the grid with the calendar button or `ArrowDown`.

### Accessibility checklist / נגישות (בקצרה)

| Action | Keys |
|--------|------|
| Open calendar | Calendar button, or `ArrowDown` on the field |
| Move between days | Arrow keys |
| Select day | `Enter` or Space |
| Close without saving | `Escape` |
| Move between controls | `Tab` (trapped inside the open dialog) |

Override strings with `labels.openCalendar`, `chooseMonthYear`, `chooseGregorianMonthYear`, `calendarDialog`, `dayGrid`, `placeholderKeyboard`, etc.

## Recommended from 1.1 / מומלץ מגרסה 1.1

**Also enable the shared Hebrew + Gregorian calendar (`showGregorian`) for new forms.**  

מגרסה **1.1** מומלץ להציג לוח משותף: רשת עברית, מספר לועזי בכל תא, ופס חודש/שנה לועזיים — יחד עם יכולות **1.2**.

Enable it with `showGregorian`. The default stays `false` so existing 1.0 calendars keep their look.

```jsx
<HebrewDatePicker
  name="hebrewDate"
  value={selectedDate}
  onChange={handleDateChange}
  label="בחר תאריך"
  showGregorian
/>
```

## Features / תכונות

- 📅 **Hebrew Calendar Support** - Full Hebrew calendar with proper month and year calculations
- 🏷️ **Marked days (1.3)** / **ימים מסומנים** — `markedDates` / `getDayMeta` with optional corner badge
- 📆 **Date range picker (1.3)** / **בורר טווח תאריכים** — `HebrewDateRangePicker` (one field, `calendars` 1 or 2, hover preview, keyboard mask)
- ♿ **Accessibility (1.2)** / **נגישות** — Named controls, dialog focus trap, arrow keys, `Enter` / `Escape`
- ⌨️ **Keyboard entry (1.2 / 1.3)** / **הקלדה** — `DD/MM/YYYY` (single) and `DD/MM/YYYY – DD/MM/YYYY` (range)
- ⭐ **Shared Hebrew + Gregorian display (1.1)** — `showGregorian`
- 📐 **Fits the viewport** - Flips above or below the field; the day grid scrolls if space is still tight
- 🎨 **CSS variable theming** - Override `--rhdp-primary`, `--rhdp-marked`, `--rhdp-range`, …
- 🔒 **Form-friendly** - `id`, `allowClear`, `disabled`, `minDate` / `maxDate`, `isDateDisabled`, `label={null}`
- 🌐 **RTL by default** - `dir` also applies to the portal popup
- 🎯 **TypeScript Support** - Definitions include all public props
- 🎪 **Portal Support** - Optional rendering outside overflow containers

## Installation / התקנה

```bash
npm install react-hebrew-datepicker
# or
yarn add react-hebrew-datepicker
```

### Importing the CSS

To get the full default styling, make sure to import the CSS file in your app's entry point (e.g. App.js or index.js):

```js
import 'react-hebrew-datepicker/dist/styles.css';
```

If you do not import this file, the date picker will render without styles.

---

## Usage / שימוש

### Basic Example (Controlled) / דוגמה בסיסית (מבוקרת)

```jsx
import React, { useState } from 'react';
import HebrewDatePicker from 'react-hebrew-datepicker';

function App() {
  const [selectedDate, setSelectedDate] = useState('');

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value);
    console.log('Selected date:', event.target.value); // ISO format: YYYY-MM-DD
  };

  return (
    <div style={{ padding: '20px' }}>
      <HebrewDatePicker
        name="hebrewDate"
        value={selectedDate}
        onChange={handleDateChange}
        label="בחר תאריך עברי"
        showGregorian
        required
      />
    </div>
  );
}

export default App;
```

### Simple Example (Uncontrolled) / דוגמה פשוטה (לא מבוקרת)

```jsx
import React from 'react';
import HebrewDatePicker from 'react-hebrew-datepicker';

function App() {
  const handleDateChange = (event) => {
    console.log('Selected date:', event.target.value); // ISO format: YYYY-MM-DD
  };

  return (
    <div style={{ padding: '20px' }}>
      <HebrewDatePicker
        name="hebrewDate"
        defaultValue="2024-01-01"
        onChange={handleDateChange}
        label="בחר תאריך עברי"
        required
      />
    </div>
  );
}

export default App;
```

### With Portal / עם פורטל

```jsx
<HebrewDatePicker
  name="hebrewDate"
  value={selectedDate}
  onChange={handleDateChange}
  label="בחר תאריך עברי"
  usePortal={true} // Renders calendar outside component tree
/>
```

### Form Integration / שילוב בטופס

```jsx
import React, { useState } from 'react';
import HebrewDatePicker from 'react-hebrew-datepicker';

function UserForm() {
  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    hebrewDate: ''
  });

  const handleInputChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log('Form data:', formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="name"
        value={formData.name}
        onChange={handleInputChange}
        placeholder="שם מלא"
      />
      
      <HebrewDatePicker
        name="hebrewDate"
        value={formData.hebrewDate}
        onChange={handleInputChange}
        label="תאריך עברי"
        required
      />
      
      <button type="submit">שלח</button>
    </form>
  );
}
```

## API Reference / מדריך API

### HebrewDatePicker Props


| Prop             | Type            | Default         | Description                                                                                       |
| ---------------- | --------------- | --------------- | ------------------------------------------------------------------------------------------------- |
| `name`           | `string`        | **required**    | The name attribute for the input field                                                            |
| `id`             | `string`        | `undefined`     | Applied to the focusable input for an external `<label htmlFor>`. Separate from `name`            |
| `allowClear`     | `boolean`       | `true`          | When `false`, hide and disable the clear action                                                   |
| `value`          | `string`        | `undefined`     | Current value as ISO `YYYY-MM-DD` (controlled)                                                    |
| `defaultValue`   | `string`        | `undefined`     | Initial value as ISO `YYYY-MM-DD` (uncontrolled)                                                  |
| `onChange`       | `function`      | `undefined`     | `(event) => void` — `event.target.value` is ISO `YYYY-MM-DD`                                      |
| `required`       | `boolean`       | `false`         | Whether the field is required                                                                     |
| `label`          | `string | null` | `"בחר תאריך"`   | Built-in label. Pass `null` to hide it (when the form already has a label)                        |
| `disabled`       | `boolean`       | `false`         | Locks the field; the calendar does not open                                                       |
| `labels`         | `object`        | Hebrew defaults | UI strings: `placeholder`, `placeholderKeyboard`, `today`, `clear`, `prevMonth`, `nextMonth`, `openCalendar`, `chooseMonthYear`, `calendarDialog`, `dayGrid`, `gregorianMonths` |
| `minDate`        | `string`        | `undefined`     | Inclusive minimum ISO date. Also expands the year list                                            |
| `maxDate`        | `string`        | `undefined`     | Inclusive maximum ISO date. Also expands the year list                                            |
| `isDateDisabled` | `function`      | `undefined`     | `(isoDate) => boolean` — block specific days in the grid                                          |
| `markedDates`    | `Record<string, DayMeta>` | `undefined` | Map ISO → `{ badge?, className?, title? }` (new in 1.3)                                           |
| `getDayMeta`     | `function`      | `undefined`     | `(isoDate) => DayMeta | undefined` — merges with `markedDates`; function wins on overlap (1.3)    |
| `showGregorian`  | `boolean`       | `false`         | Hebrew grid + Gregorian day numbers and month/year bar                                            |
| `usePortal`      | `boolean`       | `false`         | Render the calendar with a React Portal (needed inside `overflow: hidden`)                        |
| `dir`            | `"rtl" | "ltr"` | `"rtl"`         | Direction of this picker only, including the portal popup                                         |
| `className`      | `string`        | `undefined`     | Extra class on the field wrapper (set CSS variables here)                                         |
| `popupClassName` | `string`        | `undefined`     | Extra class on the calendar popup                                                                 |
| `ariaInvalid`    | `boolean`       | `undefined`     | Maps to `aria-invalid` on the focusable input                                                     |
| `ariaDescribedBy`| `string`        | `undefined`     | Maps to `aria-describedby` on the focusable input (e.g. error text id)                            |

`DayMeta`: `{ badge?: string; className?: string; title?: string }`

`labels.weekdays` — optional 7 full weekday names (Sunday→Saturday) for screen readers; the visible letters stay א–ש.

### HebrewDateRangePicker Props (1.3)

Same practical props as the single picker (`minDate`, `maxDate`, `isDateDisabled`, `markedDates`, `getDayMeta`, `showGregorian`, `usePortal`, `dir`, `disabled`, `allowClear`, `labels`, `className`, `popupClassName`, `label`, `id`), except:

| Prop           | Type                 | Description |
| -------------- | -------------------- | ----------- |
| `value`        | `{ start, end }`     | Controlled range; each side ISO `YYYY-MM-DD` or `null` |
| `defaultValue` | `{ start, end }`     | Uncontrolled initial range |
| `onChange`     | `function`           | `(event) => void` — `event.target.value` is `{ start, end }` |
| `calendars`    | `1 \| 2`             | Month panels in the popup. Default `2` (side by side). Use `1` for a single month |
| `ariaInvalid` / `ariaDescribedBy` | same as single | Forwarded to the focusable input |

`labels.rangeSeparator` (default ` – `) is used in the Hebrew display and the keyboard mask. Dual panels use `labels.rangeFrom` (default `מ־`) and `labels.rangeTo` (default `עד־`). Same calendar a11y improvements apply (shared `CalendarPopup`).

### Usage Modes / מצבי שימוש

**Controlled Mode** - You manage the state externally:

```jsx
const [date, setDate] = useState('');
<HebrewDatePicker value={date} onChange={(e) => setDate(e.target.value)} />
```

**Uncontrolled Mode** - Component manages its own state:

```jsx
<HebrewDatePicker defaultValue="2024-01-01" onChange={(e) => console.log(e.target.value)} />
```

### Theming / ערכת צבעים

Default accent is `#4da6ff`. Override CSS variables on `className` (works with Portal too):

```css
.my-datepicker {
  --rhdp-primary: #1677ff;
}
```

```jsx
<HebrewDatePicker className="my-datepicker" showGregorian />
```

Useful variables: `--rhdp-primary`, `--rhdp-on-primary`, `--rhdp-surface`, `--rhdp-text`, `--rhdp-border`, `--rhdp-font`, `--rhdp-shadow`, `--rhdp-radius`, `--rhdp-gregorian`, `--rhdp-gregorian-bar`, `--rhdp-marked`, `--rhdp-marked-badge`, `--rhdp-range`, `--rhdp-range-endpoint`, `--rhdp-tooltip-bg`, `--rhdp-tooltip-text`.

`popupClassName` styles the opened calendar when it is rendered with `usePortal` (outside the field wrapper).

### Form examples / דוגמאות טופס

Birth date (no future dates; year list follows the range):

```jsx
<HebrewDatePicker
  name="birthDate"
  value={birthDate}
  onChange={handleDateChange}
  label="תאריך לידה"
  minDate="1940-01-01"
  maxDate={todayIso}
  showGregorian
/>
```

Hide the built-in label when the form already renders one. Pass `id` so the external label can focus the input:

```jsx
<label htmlFor="birthDate">תאריך לידה</label>
<HebrewDatePicker
  id="birthDate"
  name="birthDate"
  value={date}
  onChange={onChange}
  label={null}
/>
```

Required field that must not be cleared after a date is chosen:

```jsx
<HebrewDatePicker
  id="assignment-ended-at"
  name="assignment-ended-at"
  label={null}
  allowClear={false}
  value={isoDate}
  onChange={onChange}
/>
```

Without `minDate` / `maxDate`, the year picker stays at ±30 around the displayed year (same as 1.0.x).

The calendar opens below the field when there is room, and above when there is not. If neither side has enough space, the popup stays in the viewport and the day grid scrolls. Use `usePortal` inside a Drawer / `overflow: hidden` parent.

### Deploying the demo / פרסום הדמו

```bash
npm run deploy:demo
```

Builds the library and the Vite demo site (GitHub Pages). After a release, run this so the [live demo](https://es-mes.github.io/react-hebrew-datepicker/) matches the published npm version.

## Dependencies / תלויות

- **React** >= 16.8.0 (with Hooks support)
- **@hebcal/core** - For Hebrew calendar calculations
- **react-icons** - For calendar and navigation icons

## Browser Support / תמיכה בדפדפנים

- Chrome >= 60
- Firefox >= 60
- Safari >= 12
- Edge >= 79

## Contributing / תרומה

Contributions are welcome! Please feel free to submit a Pull Request.

תרומות מתקבלות בברכה! אנא הגישו Pull Request.

### Development Setup / הגדרת פיתוח

```bash
# Clone the repository
git clone https://github.com/Es-Mes/react-hebrew-datepicker.git

# Install dependencies
npm install

# Watch the package and open the local demo
npm run demo:install
npm run demo:watch

# Build for production
npm run build
```

## License / רישיון

MIT License - see [LICENSE](LICENSE) file for details.

See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Support / תמיכה

If you have any issues or questions, please open an issue on [GitHub](https://github.com/Es-Mes/react-hebrew-datepicker/issues).

אם יש לכם בעיות או שאלות, אנא פתחו issue ב-[GitHub](https://github.com/Es-Mes/react-hebrew-datepicker/issues).

---

Made with ❤️ for the Hebrew-speaking developer community.

נוצר ב-❤️ עבור קהילת המפתחים דוברי העברית ולשימוש נח בלוח העברי.