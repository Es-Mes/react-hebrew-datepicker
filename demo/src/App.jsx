import { useState } from 'react'
import HebrewDatePicker from '../../dist/index.esm.js'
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

function App() {
  const todayIso = toLocalIso(new Date())
  const [gregorianDate, setGregorianDate] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [themeDate, setThemeDate] = useState('')
  const [externalLabelDate, setExternalLabelDate] = useState('')
  const [requiredDate, setRequiredDate] = useState(todayIso)
  const [englishLabelsDate, setEnglishLabelsDate] = useState('')
  const [keyboardDate, setKeyboardDate] = useState('')

  return (
    <div className="app">
      <header className="app-header">
        <h1>React Hebrew DatePicker Demo</h1>
        <p>דמו לקומפוננטת בוחר התאריכים העברי</p>
        <div className="header-highlight header-highlight-12" dir="rtl">
          <p className="header-highlight-title">חדש ב־1.2</p>
          <ul className="header-highlight-list">
            <li>מקלדת ונגישות — מתאים לטפסים ציבוריים</li>
            <li>
              הקלדה בפורמט{' '}
              <span className="rhdp-ltr-embed" dir="ltr">DD/MM/YYYY</span>
            </li>
            <li>גלילת עכבר להחלפת חודש בלוח</li>
          </ul>
        </div>
        <p className="header-highlight-secondary" dir="rtl">
          מומלץ גם מ־1.1: תצוגה משותפת עברי ולועזי בכל תא.
          {' '}הפעלה: <code className="rhdp-ltr-embed" dir="ltr">showGregorian</code>
        </p>
        <div className="links">
          <a href="https://www.npmjs.com/package/react-hebrew-datepicker" target="_blank" rel="noopener noreferrer">
            npm Package
          </a>
          <a href="https://github.com/Es-Mes/react-hebrew-datepicker" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href="https://github.com/Es-Mes/react-hebrew-datepicker#usage--שימוש" target="_blank" rel="noopener noreferrer">
            Documentation
          </a>
        </div>
      </header>

      <main className="app-main">
        <section className="demo-section demo-section-featured demo-section-12">
          <div className="section-heading">
            <span className="new-badge new-badge-12">חדש ב־1.2</span>
            <h2>מקלדת ונגישות</h2>
          </div>
          <ul className="demo-feature-list" dir="rtl">
            <li>
              הקלדה בפורמט{' '}
              <span className="rhdp-ltr-embed" dir="ltr">DD/MM/YYYY</span>
              {' '}— ספרות בלבד, קווים ותבנית ברקע אוטומטית
            </li>
            <li>בפוקוס חוזר — התאריך נבחר מחדש; הקלדה מחליפה בלי מחיקה ידנית</li>
            <li>חצים בין ימים, לחיצה על <span className="rhdp-ltr-embed" dir="ltr">Escape</span> לסגירה</li>
            <li>גלילת עכבר על הימים להחלפת חודש</li>
            <li>בוחר חודש ושנה (עברי ולועזי) — נסגר אחרי שתי בחירות</li>
          </ul>
          <div className="demo-container">
            <HebrewDatePicker
              name="keyboardDate"
              value={keyboardDate}
              onChange={(event) => setKeyboardDate(event.target.value)}
              label="תאריך — מקלדת / עכבר / נגישות"
              showGregorian
              usePortal
            />
            <SelectedDate value={keyboardDate} />
          </div>
        </section>

        <section className="demo-section demo-section-featured">
          <div className="section-heading">
            <span className="new-badge new-badge-muted">מומלץ</span>
            <h2>תצוגה משותפת — עברי + לועזי</h2>
          </div>
          <p>
            רשת עברית, מספר לועזי בכל תא, ופס חודש/שנה לועזיים — <code>showGregorian</code>.
            כבוי כברירת מחדל כדי לא לשנות לוחות קיימים; בטפסים חדשים מומלץ יחד עם יכולות 1.2.
          </p>
          <div className="demo-container">
            <HebrewDatePicker
              name="gregorianDate"
              value={gregorianDate}
              onChange={(event) => setGregorianDate(event.target.value)}
              label="תאריך עברי"
              showGregorian
              usePortal
            />
            <SelectedDate value={gregorianDate} />
          </div>
        </section>

        <div className="demo-grid">
          <section className="demo-section">
            <h2>תאריך לידה</h2>
            <p>
              <code>minDate</code> / <code>maxDate</code> חוסמים ימים בלוח ומרחיבים את רשימת השנים.
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                name="birthDate"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                label="תאריך לידה"
                minDate="1940-01-01"
                maxDate={todayIso}
              />
              <SelectedDate value={birthDate} />
            </div>
          </section>

          <section className="demo-section">
            <h2>ערכת צבעים</h2>
            <p>
              דריסת <code>--rhdp-primary</code> דרך <code>className</code>. שאר הדוגמאות נשארות כחולות.
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                name="themeDate"
                value={themeDate}
                onChange={(event) => setThemeDate(event.target.value)}
                label="תאריך עם צבע מותאם"
                className="rhdp-theme-green"
                usePortal
              />
              <SelectedDate value={themeDate} />
            </div>
          </section>
        </div>

        <div className="demo-grid">
          <section className="demo-section">
            <h2>שדה נעול</h2>
            <p>
              <code>disabled</code> — לחיצה לא פותחת את הלוח.
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                id="disabledDate"
                name="disabledDate"
                defaultValue="2024-01-01"
                label="תאריך נעול"
                allowClear={false}
                disabled
              />
            </div>
          </section>

          <section className="demo-section">
            <h2>תווית חיצונית</h2>
            <p>
              <code>label=&#123;null&#125;</code> כשיש כבר תווית של הטופס.
            </p>
            <div className="demo-container">
              <label className="external-field-label" htmlFor="externalLabelDate">
                תאריך מהטופס החיצוני
              </label>
              <HebrewDatePicker
                id="externalLabelDate"
                name="externalLabelDate"
                value={externalLabelDate}
                onChange={(event) => setExternalLabelDate(event.target.value)}
                label={null}
              />
            </div>
          </section>
        </div>

        <div className="demo-grid">
          <section className="demo-section">
            <h2>שדה חובה בלי ניקוי</h2>
            <p>
              <code>allowClear=&#123;false&#125;</code> מסתיר את «נקה» ולא מאפשר לרוקן תאריך שנבחר.
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                id="assignment-ended-at"
                name="assignment-ended-at"
                value={requiredDate}
                onChange={(event) => setRequiredDate(event.target.value)}
                label="תאריך סיום שיבוץ"
                allowClear={false}
                required
              />
              <SelectedDate value={requiredDate} />
            </div>
          </section>

          <section className="demo-section">
            <h2>בלי ניקוי + labels.clear</h2>
            <p>
              גם אם מועבר <code>labels.clear</code>, הפעולה לא מוצגת כש־<code>allowClear=&#123;false&#125;</code>.
            </p>
            <div className="demo-container">
              <HebrewDatePicker
                id="requiredDateWithClearLabel"
                name="requiredDateWithClearLabel"
                value={requiredDate}
                onChange={(event) => setRequiredDate(event.target.value)}
                label="תאריך חובה"
                allowClear={false}
                labels={{ clear: 'מחק בכל זאת' }}
              />
            </div>
          </section>
        </div>

        <section className="demo-section demo-section-ltr">
          <h2>Portal + LTR</h2>
          <p>
            <code>usePortal</code> מוציא את הלוח מ־overflow. <code>dir="ltr"</code> ו־<code>labels</code> לאנגלית.
          </p>
          <div className="demo-container">
            <HebrewDatePicker
              id="englishLabelsDate"
              name="englishLabelsDate"
              value={englishLabelsDate}
              onChange={(event) => setEnglishLabelsDate(event.target.value)}
              dir="ltr"
              usePortal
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
