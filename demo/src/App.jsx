import { useMemo, useState } from 'react'
import HebrewDatePicker, { HebrewDateRangePicker } from '../../dist/index.esm.js'
import '../../dist/styles.css'
import './App.css'

function toLocalIso(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

function SelectedDate({ value, emptyLabel = 'לא נבחר תאריך' }) {
  return (
    <div className="result">
      <strong>תאריך שנבחר:</strong>{' '}
      {value ? (
        <span className="result-date" dir="ltr">{formatDisplayDate(value)}</span>
      ) : (
        emptyLabel
      )}
    </div>
  )
}

function SelectedRange({ value, emptyLabel = 'לא נבחר טווח' }) {
  const start = value?.start
  const end = value?.end
  return (
    <div className="result">
      <strong>טווח שנבחר:</strong>{' '}
      {start || end ? (
        <span className="result-date" dir="ltr">
          {formatDisplayDate(start) || '…'}
          {' – '}
          {formatDisplayDate(end) || '…'}
        </span>
      ) : (
        emptyLabel
      )}
    </div>
  )
}

function addDaysIso(iso, days) {
  const date = new Date(`${iso}T12:00:00`)
  date.setDate(date.getDate() + days)
  return toLocalIso(date)
}

function IconNpm({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path fill="currentColor" d="M0 0v16h16V0H0zm13 13h-2V5H8v8H3V3h10v10z" />
    </svg>
  )
}

function IconGithub({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  )
}

function IconDocs({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 1.5A1.5 1.5 0 0 1 4.5 0h5.793a1.5 1.5 0 0 1 1.06.44l1.207 1.207A1.5 1.5 0 0 1 13 2.707V14.5A1.5 1.5 0 0 1 11.5 16h-7A1.5 1.5 0 0 1 3 14.5v-13zM4.5 1a.5.5 0 0 0-.5.5v13a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5V4H9.5A1.5 1.5 0 0 1 8 2.5V1H4.5zm5 0v1.5a.5.5 0 0 0 .5.5H11.5L9.5 1zM5 7.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5z"
      />
    </svg>
  )
}

function IconCalendarsDual({ className }) {
  return (
    <svg className={className} viewBox="0 0 26 16" width="22" height="14" aria-hidden="true">
      <rect x="0.75" y="2.5" width="11" height="12" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <rect x="14.25" y="2.5" width="11" height="12" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path stroke="currentColor" strokeWidth="1.4" d="M0.75 6h11M14.25 6h11" />
      <path stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" d="M3.5 1.4v2.4M8.9 1.4v2.4M16.9 1.4v2.4M22.3 1.4v2.4" />
      <circle cx="3.6" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="6.2" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="8.8" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="3.6" cy="11.7" r="0.85" fill="currentColor" />
      <circle cx="6.2" cy="11.7" r="0.85" fill="currentColor" />
      <circle cx="17" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="19.6" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="22.2" cy="9.1" r="0.85" fill="currentColor" />
      <circle cx="17" cy="11.7" r="0.85" fill="currentColor" />
      <circle cx="19.6" cy="11.7" r="0.85" fill="currentColor" />
    </svg>
  )
}

function IconCalendarSingle({ className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <rect x="1.6" y="2.8" width="12.8" height="11.4" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path stroke="currentColor" strokeWidth="1.4" d="M1.6 6.2h12.8" />
      <path stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" d="M4.6 1.4v2.5M11.4 1.4v2.5" />
      <circle cx="4.7" cy="9.2" r="0.9" fill="currentColor" />
      <circle cx="8" cy="9.2" r="0.9" fill="currentColor" />
      <circle cx="11.3" cy="9.2" r="0.9" fill="currentColor" />
      <circle cx="4.7" cy="12" r="0.9" fill="currentColor" />
      <circle cx="8" cy="12" r="0.9" fill="currentColor" />
    </svg>
  )
}

function App() {
  const todayIso = toLocalIso(new Date())
  const [keyboardDate, setKeyboardDate] = useState('')
  const [markedDayDate, setMarkedDayDate] = useState('')
  const [birthdayDate, setBirthdayDate] = useState('')
  const [campaignRange, setCampaignRange] = useState({ start: null, end: null })
  const [rangeCalendars, setRangeCalendars] = useState(2)
  const [birthDate, setBirthDate] = useState('')
  const [requiredDate, setRequiredDate] = useState(todayIso)
  const [themeDate, setThemeDate] = useState('')
  const [hebrewOnlyDate, setHebrewOnlyDate] = useState('')
  const [englishLabelsDate, setEnglishLabelsDate] = useState('')

  const campaignMarkedDates = useMemo(() => {
    const day1 = addDaysIso(todayIso, 2)
    const day2 = addDaysIso(todayIso, 3)
    const day3 = addDaysIso(todayIso, 4)
    return {
      [day1]: { badge: '1', title: 'יום 1 במבצע' },
      [day2]: { badge: '2', title: 'יום 2 במבצע' },
      [day3]: { badge: '3', title: 'יום 3 במבצע' },
    }
  }, [todayIso])

  const birthdayMarkedDates = useMemo(() => ({
    [addDaysIso(todayIso, 10)]: { badge: '🎂', title: 'יום הולדת' },
  }), [todayIso])

  return (
    <div className="app">
      <header className="app-header">
        <p className="eyebrow">react-hebrew-datepicker · 1.3</p>
        <h1>בוחר תאריכים עברי</h1>
        <p className="header-lead">
          דמו חי — טווח, ימים מסומנים, מקלדת ונגישות
        </p>
        <div className="links">
          <a className="link-npm" href="https://www.npmjs.com/package/react-hebrew-datepicker" target="_blank" rel="noopener noreferrer">
            <IconNpm />
            npm
          </a>
          <a className="link-github" href="https://github.com/Es-Mes/react-hebrew-datepicker" target="_blank" rel="noopener noreferrer">
            <IconGithub />
            GitHub
          </a>
          <a className="link-docs" href="https://github.com/Es-Mes/react-hebrew-datepicker#usage--שימוש" target="_blank" rel="noopener noreferrer">
            <IconDocs />
            Docs
          </a>
        </div>
      </header>

      <main className="app-main">
        <section className="demo-card demo-card-accent-green">
          <div className="section-heading">
            <span className="new-badge new-badge-12">חדש ב־1.3</span>
            <h2>בורר טווח תאריכים</h2>
          </div>
          <p className="section-lead">
            שדה אחד · שני לוחות (מ־ ננעל אחרי התחלה, עד־ גולל) או לוח אחד · הובר · הקלדה{' '}
            <span className="rhdp-ltr-embed" dir="ltr">DD/MM/YYYY – DD/MM/YYYY</span>
          </p>
          <div className="demo-container">
            <div className="demo-inline-controls" dir="rtl">
              <span>תצוגה:</span>
              <button
                type="button"
                className={[
                  'demo-chip',
                  'demo-chip-dual',
                  rangeCalendars === 2 && 'demo-chip-active',
                ].filter(Boolean).join(' ')}
                onClick={() => setRangeCalendars(2)}
              >
                <IconCalendarsDual />
                שני לוחות
              </button>
              <button
                type="button"
                className={[
                  'demo-chip',
                  'demo-chip-single',
                  rangeCalendars === 1 && 'demo-chip-active',
                ].filter(Boolean).join(' ')}
                onClick={() => setRangeCalendars(1)}
              >
                <IconCalendarSingle />
                לוח אחד
              </button>
            </div>
            <HebrewDateRangePicker
              name="campaignRange"
              value={campaignRange}
              onChange={(event) => setCampaignRange(event.target.value)}
              label="טווח מבצע"
              calendars={rangeCalendars}
              showGregorian
              usePortal
            />
            <SelectedRange value={campaignRange} />
          </div>
        </section>

        <section className="demo-card demo-card-accent-mint">
          <div className="section-heading">
            <span className="new-badge new-badge-12">1.3</span>
            <h2>ימים מסומנים</h2>
          </div>
          <p className="section-lead">
            תגית קצרה על התא · tooltip שחור חמוד לטקסט המלא
          </p>
          <div className="demo-grid">
            <div className="demo-container">
              <HebrewDatePicker
                name="markedDayDate"
                value={markedDayDate}
                onChange={(event) => setMarkedDayDate(event.target.value)}
                label="ימי מבצע — 1, 2, 3"
                showGregorian
                usePortal
                markedDates={campaignMarkedDates}
              />
              <SelectedDate value={markedDayDate} />
            </div>
            <div className="demo-container">
              <HebrewDatePicker
                name="birthdayDate"
                value={birthdayDate}
                onChange={(event) => setBirthdayDate(event.target.value)}
                label="יום הולדת — 🎂"
                showGregorian
                usePortal
                markedDates={birthdayMarkedDates}
              />
              <p className="demo-hint" dir="rtl">עברו עם העכבר על התא עם העוגה</p>
              <SelectedDate value={birthdayDate} />
            </div>
          </div>
        </section>

        <section className="demo-card demo-card-accent-sky">
          <div className="section-heading">
            <span className="new-badge">1.2</span>
            <h2>מקלדת · נגישות · עברי+לועזי</h2>
          </div>
          <p className="section-lead">
            הקלדה{' '}
            <span className="rhdp-ltr-embed" dir="ltr">DD/MM/YYYY</span>
            {' '}· חצים · Escape · גלילת חודש ·{' '}
            <code className="rhdp-ltr-embed" dir="ltr">showGregorian</code>
          </p>
          <div className="demo-container">
            <HebrewDatePicker
              name="keyboardDate"
              value={keyboardDate}
              onChange={(event) => setKeyboardDate(event.target.value)}
              label="נסו להקליד או לבחור מהלוח"
              showGregorian
              usePortal
            />
            <SelectedDate value={keyboardDate} />
          </div>
        </section>

        <div className="demo-grid">
          <section className="demo-card demo-card-accent-slate">
            <div className="section-heading">
              <h2>עברי בלבד</h2>
            </div>
            <p className="section-lead">
              ברירת המחדל של החבילה — בלי{' '}
              <code className="rhdp-ltr-embed" dir="ltr">showGregorian</code>
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                name="hebrewOnlyDate"
                value={hebrewOnlyDate}
                onChange={(event) => setHebrewOnlyDate(event.target.value)}
                label="תאריך עברי"
                usePortal
              />
              <SelectedDate value={hebrewOnlyDate} />
            </div>
          </section>

          <section className="demo-card demo-card-accent-teal">
            <div className="section-heading">
              <h2>ערכת צבעים</h2>
            </div>
            <p className="section-lead">
              דריסת <code>--rhdp-primary</code> דרך <code>className</code> · עברי בלבד
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                name="themeDate"
                value={themeDate}
                onChange={(event) => setThemeDate(event.target.value)}
                label="ירוק מותאם"
                className="rhdp-theme-green"
                usePortal
              />
              <SelectedDate value={themeDate} />
            </div>
          </section>
        </div>

        <section className="demo-card demo-card-accent-amber">
          <div className="section-heading">
            <h2>טופס</h2>
          </div>
          <p className="section-lead">
            <code>minDate</code> / <code>maxDate</code> · <code>allowClear={'{false}'}</code> · תווית חיצונית
          </p>
          <div className="demo-container">
            <HebrewDatePicker
              name="birthDate"
              value={birthDate}
              onChange={(event) => setBirthDate(event.target.value)}
              label="תאריך לידה"
              minDate="1940-01-01"
              maxDate={todayIso}
              showGregorian
            />
            <SelectedDate value={birthDate} />
            <label className="external-field-label" htmlFor="assignment-ended-at">
              סיום שיבוץ (בלי ניקוי)
            </label>
            <HebrewDatePicker
              id="assignment-ended-at"
              name="assignment-ended-at"
              value={requiredDate}
              onChange={(event) => setRequiredDate(event.target.value)}
              label={null}
              allowClear={false}
              required
            />
            <HebrewDatePicker
              id="disabledDate"
              name="disabledDate"
              defaultValue="2024-01-01"
              label="שדה נעול"
              allowClear={false}
              disabled
            />
          </div>
        </section>

        <section className="demo-card demo-card-ltr demo-card-accent-slate">
          <div className="section-heading section-heading-ltr">
            <h2>LTR + English labels</h2>
          </div>
          <p className="section-lead section-lead-ltr">
            <code>dir=&quot;ltr&quot;</code> and <code>usePortal</code> for overflow-safe popups
          </p>
          <div className="demo-container">
            <HebrewDatePicker
              id="englishLabelsDate"
              name="englishLabelsDate"
              value={englishLabelsDate}
              onChange={(event) => setEnglishLabelsDate(event.target.value)}
              dir="ltr"
              usePortal
              showGregorian
              label="Appointment date"
              labels={{
                placeholder: 'Select a Hebrew date',
                placeholderKeyboard: 'DD/MM/YYYY',
                today: 'Today',
                clear: 'Clear',
                nextMonth: 'Next month',
                prevMonth: 'Previous month',
                openCalendar: 'Open calendar',
                chooseMonthYear: 'Choose Hebrew month and year',
                chooseGregorianMonthYear: 'Choose Gregorian month and year',
              }}
            />
            <SelectedDate value={englishLabelsDate} emptyLabel="none" />
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>נוצר עבור קהילת המפתחים דוברי העברית ומשתמשי הלוח העברי</p>
        <p>Made for the Hebrew-speaking developer community</p>
      </footer>
    </div>
  )
}

export default App
