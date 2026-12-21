'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { Input } from '../input/Input';
import { Select } from '../input/Select';
import { SegmentedControl } from '../segmented-control/SegmentedControl';
import { daysInMonth, shortMonthName, type TimelineDate } from '../timeline/dates';

type Era = 'bc' | 'ad';

const ERAS = [
  { value: 'bc', label: 'BC' },
  { value: 'ad', label: 'AD' },
];

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

const isSameDate = (a: TimelineDate | undefined, b: TimelineDate | undefined) =>
  a?.year === b?.year && a?.month === b?.month && a?.day === b?.day;

/** The date the fields describe, or undefined while the year is empty or not a number. */
const toDate = (yearText: string, era: Era, month?: number, day?: number) => {
  if (!/^\d+$/.test(yearText.trim())) return undefined;
  const year = Number(yearText);
  if (year === 0) return undefined;
  const date: TimelineDate = { year: era === 'bc' ? -year : year };
  if (month) date.month = month;
  if (month && day) date.day = day;
  return date;
};

export type DateFieldProps = Omit<
  ComponentPropsWithoutRef<'fieldset'>,
  'children' | 'defaultValue' | 'onChange'
> & {
  /** Names the date. It shows in capitals. */
  label: ReactNode;
  /** A hint below the fields, such as "Month and day are optional." */
  helper?: ReactNode;
  /** What is wrong with the date. It marks the year as invalid. */
  error?: ReactNode;
  /** The date, or undefined when there is none yet. */
  value: TimelineDate | undefined;
  /**
   * Called on every change, with the new date or with undefined while the year is empty or
   * not a number.
   */
  onValueChange: (value: TimelineDate | undefined) => void;
};

/**
 * A year, BC or AD, and an optional month and day: the parts of a TimelineDate. February
 * offers 29 days, because some old calendars had leap years ours doesn't.
 */
export const DateField = forwardRef<HTMLFieldSetElement, DateFieldProps>(
  (
    { label, helper, error, value, onValueChange, disabled, className, ...props },
    ref,
  ) => {
    const id = useId();
    const [yearText, setYearText] = useState(value ? String(Math.abs(value.year)) : '');
    const [era, setEra] = useState<Era>(value && value.year < 0 ? 'bc' : 'ad');
    const [month, setMonth] = useState(value?.month);
    const [day, setDay] = useState(value?.day);

    // The date these fields last reported. A different value came from the app, such as a
    // reset, so the fields show it.
    const reported = useRef(value);
    useEffect(() => {
      if (isSameDate(value, reported.current)) return;
      reported.current = value;
      if (value) {
        setYearText(String(Math.abs(value.year)));
        setEra(value.year < 0 ? 'bc' : 'ad');
      } else {
        setYearText('');
      }
      setMonth(value?.month);
      setDay(value?.day);
    }, [value]);

    const update = (next: {
      yearText?: string;
      era?: Era;
      month?: number | undefined;
      day?: number | undefined;
    }) => {
      const nextYearText = next.yearText ?? yearText;
      const nextEra = next.era ?? era;
      const nextMonth = 'month' in next ? next.month : month;
      // A day that the new month doesn't have becomes its last day.
      let nextDay = 'day' in next ? next.day : day;
      if (!nextMonth) nextDay = undefined;
      else if (nextDay) nextDay = Math.min(nextDay, daysInMonth(nextMonth));
      setYearText(nextYearText);
      setEra(nextEra);
      setMonth(nextMonth);
      setDay(nextDay);
      const date = toDate(nextYearText, nextEra, nextMonth, nextDay);
      reported.current = date;
      onValueChange(date);
    };

    const helperId = helper ? `${id}-helper` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const toNumber = (text: string) => (text ? Number(text) : undefined);

    return (
      <fieldset
        ref={ref}
        disabled={disabled}
        aria-describedby={[helperId, errorId].filter(Boolean).join(' ') || undefined}
        {...props}
        className={['ts-date-field', className].filter(Boolean).join(' ')}
      >
        <legend className="ts-field-label ts-date-field-label">{label}</legend>
        <div className="ts-date-field-row">
          <Input
            className="ts-date-field-year"
            aria-label="Year"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Year"
            aria-invalid={error ? true : undefined}
            value={yearText}
            onChange={(event) => update({ yearText: event.target.value })}
          />
          <SegmentedControl
            className="ts-date-field-era"
            aria-label="Era"
            name={`${id}-era`}
            options={ERAS}
            value={era}
            disabled={disabled}
            onValueChange={(next) => update({ era: next as Era })}
          />
          <Select
            className="ts-date-field-month"
            aria-label="Month"
            value={month ?? ''}
            onChange={(event) => update({ month: toNumber(event.target.value) })}
          >
            <option value="">Month</option>
            {MONTHS.map((number) => (
              <option key={number} value={number}>
                {shortMonthName(number)}
              </option>
            ))}
          </Select>
          <Select
            className="ts-date-field-day"
            aria-label="Day"
            disabled={disabled || !month}
            value={day ?? ''}
            onChange={(event) => update({ day: toNumber(event.target.value) })}
          >
            <option value="">Day</option>
            {Array.from({ length: month ? daysInMonth(month) : 0 }, (_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1}
              </option>
            ))}
          </Select>
        </div>
        {helper && (
          <p id={helperId} className="ts-field-helper">
            {helper}
          </p>
        )}
        {error && (
          <p id={errorId} className="ts-field-error">
            {error}
          </p>
        )}
      </fieldset>
    );
  },
);
DateField.displayName = 'DateField';
