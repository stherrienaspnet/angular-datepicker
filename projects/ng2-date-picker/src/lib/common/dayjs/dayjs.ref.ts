export type UnitType = 'millisecond' | 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year' | 'date'
  | 'ms' | 's' | 'm' | 'h' | 'd' | 'M' | 'y' | 'D';
export type ManipulateType = Exclude<UnitType, 'date' | 'D'> | 'week' | 'w';
export type OpUnitType = UnitType | 'week' | 'w';

type NormalizedUnit = 'millisecond' | 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year' | 'date';

const UNIT_ALIASES: { [key: string]: NormalizedUnit } = {
  ms: 'millisecond', millisecond: 'millisecond', milliseconds: 'millisecond',
  s: 'second', second: 'second', seconds: 'second',
  m: 'minute', minute: 'minute', minutes: 'minute',
  h: 'hour', hour: 'hour', hours: 'hour',
  d: 'day', day: 'day', days: 'day',
  D: 'date', date: 'date', dates: 'date',
  w: 'week', week: 'week', weeks: 'week',
  M: 'month', month: 'month', months: 'month',
  y: 'year', year: 'year', years: 'year'
};

function normalizeUnit(unit: string): NormalizedUnit {
  return UNIT_ALIASES[unit] || UNIT_ALIASES[String(unit).toLowerCase()] || (String(unit).toLowerCase() as NormalizedUnit);
}

let currentLocale = 'en';

/** Sets the locale (BCP 47 tag, e.g. 'fr') used by Intl to format and parse month and weekday names. */
export function setDayjsLocale(locale: string): void {
  currentLocale = locale || 'en';
}

export function getDayjsLocale(): string {
  return currentLocale;
}

function resolveLocale(locale: string): string {
  const intlLocale = locale === 'en' ? 'en-US' : locale;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([intlLocale]).length ? intlLocale : 'en-US';
  } catch {
    return 'en-US';
  }
}

export interface DayjsLocaleOverrides {
  weekdaysShort?: string[];
  weekdays?: string[];
  monthsShort?: string[];
  months?: string[];
}

const localeOverrides: { [locale: string]: DayjsLocaleOverrides } = {};

/** Overrides the names provided by Intl for a locale (ex: custom abbreviations). Arrays are indexed from Sunday / January. */
export function setDayjsLocaleOverrides(locale: string, overrides: DayjsLocaleOverrides): void {
  localeOverrides[locale] = {...localeOverrides[locale], ...overrides};
}

function monthName(locale: string, month: number, style: 'long' | 'short'): string {
  const custom = localeOverrides[locale]?.[style === 'long' ? 'months' : 'monthsShort'];
  if (custom && custom[month]) {
    return custom[month];
  }
  return new Intl.DateTimeFormat(resolveLocale(locale), {month: style}).format(new Date(2021, month, 1));
}

function weekdayName(locale: string, day: number, style: 'long' | 'short'): string {
  const custom = localeOverrides[locale]?.[style === 'long' ? 'weekdays' : 'weekdaysShort'];
  if (custom && custom[day]) {
    return custom[day];
  }
  return new Intl.DateTimeFormat(resolveLocale(locale), {weekday: style}).format(new Date(2021, 0, 3 + day));
}

function pad(value: number, length = 2): string {
  return String(Math.abs(value)).padStart(length, '0');
}

const FORMAT_TOKENS = /\[([^\]]*)]|YYYY|YY|MMMM|MMM|MM|M|DD|D|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|SSS|ZZ|Z|A|a/g;

const ISO_PARSE = /^(\d{4})[-/]?(\d{1,2})?[-/]?(\d{0,2})[Tt\s]*(\d{1,2})?:?(\d{1,2})?:?(\d{1,2})?[.:]?(\d+)?$/;

type DayjsInput = Dayjs | Date | string | number | null | undefined;

export class Dayjs {
  private readonly $d: Date;
  private readonly $locale: string;

  constructor(date: Date, locale: string = currentLocale) {
    this.$d = date;
    this.$locale = locale;
  }

  isValid(): boolean {
    return !isNaN(this.$d.getTime());
  }

  clone(): Dayjs {
    return new Dayjs(new Date(this.$d.getTime()), this.$locale);
  }

  toDate(): Date {
    return new Date(this.$d.getTime());
  }

  valueOf(): number {
    return this.$d.getTime();
  }

  unix(): number {
    return Math.floor(this.valueOf() / 1000);
  }

  toISOString(): string {
    return this.$d.toISOString();
  }

  toJSON(): string | null {
    return this.isValid() ? this.toISOString() : null;
  }

  toString(): string {
    return this.$d.toUTCString();
  }

  locale(): string;
  locale(locale: string): Dayjs;
  locale(locale?: string): string | Dayjs {
    return locale === undefined ? this.$locale : new Dayjs(new Date(this.$d.getTime()), locale);
  }

  year(): number;
  year(value: number): Dayjs;
  year(value?: number): number | Dayjs {
    return this.accessor('year', value);
  }

  month(): number;
  month(value: number): Dayjs;
  month(value?: number): number | Dayjs {
    return this.accessor('month', value);
  }

  date(): number;
  date(value: number): Dayjs;
  date(value?: number): number | Dayjs {
    return this.accessor('date', value);
  }

  day(): number;
  day(value: number): Dayjs;
  day(value?: number): number | Dayjs {
    return this.accessor('day', value);
  }

  hour(): number;
  hour(value: number): Dayjs;
  hour(value?: number): number | Dayjs {
    return this.accessor('hour', value);
  }

  minute(): number;
  minute(value: number): Dayjs;
  minute(value?: number): number | Dayjs {
    return this.accessor('minute', value);
  }

  second(): number;
  second(value: number): Dayjs;
  second(value?: number): number | Dayjs {
    return this.accessor('second', value);
  }

  millisecond(): number;
  millisecond(value: number): Dayjs;
  millisecond(value?: number): number | Dayjs {
    return this.accessor('millisecond', value);
  }

  get(unit: UnitType): number {
    return this.accessor(normalizeUnit(unit), undefined) as number;
  }

  set(unit: UnitType, value: number): Dayjs {
    return this.accessor(normalizeUnit(unit), value) as Dayjs;
  }

  add(amount: number, unit: ManipulateType = 'millisecond'): Dayjs {
    const d = new Date(this.$d.getTime());
    switch (normalizeUnit(unit)) {
      case 'year':
        return this.addMonths(amount * 12);
      case 'month':
        return this.addMonths(amount);
      case 'week':
        d.setDate(d.getDate() + amount * 7);
        break;
      case 'day':
      case 'date':
        d.setDate(d.getDate() + amount);
        break;
      case 'hour':
        d.setTime(d.getTime() + amount * 3600000);
        break;
      case 'minute':
        d.setTime(d.getTime() + amount * 60000);
        break;
      case 'second':
        d.setTime(d.getTime() + amount * 1000);
        break;
      default:
        d.setTime(d.getTime() + amount);
    }
    return new Dayjs(d, this.$locale);
  }

  subtract(amount: number, unit: ManipulateType = 'millisecond'): Dayjs {
    return this.add(-amount, unit);
  }

  startOf(unit: OpUnitType): Dayjs {
    const d = this.$d;
    const y = d.getFullYear();
    const mo = d.getMonth();
    const da = d.getDate();
    let res: Date;
    switch (normalizeUnit(unit)) {
      case 'year':
        res = new Date(y, 0, 1);
        break;
      case 'month':
        res = new Date(y, mo, 1);
        break;
      case 'week':
        res = new Date(y, mo, da - d.getDay());
        break;
      case 'day':
      case 'date':
        res = new Date(y, mo, da);
        break;
      case 'hour':
        res = new Date(y, mo, da, d.getHours());
        break;
      case 'minute':
        res = new Date(y, mo, da, d.getHours(), d.getMinutes());
        break;
      case 'second':
        res = new Date(y, mo, da, d.getHours(), d.getMinutes(), d.getSeconds());
        break;
      default:
        res = new Date(d.getTime());
    }
    return new Dayjs(res, this.$locale);
  }

  endOf(unit: OpUnitType): Dayjs {
    const u = normalizeUnit(unit);
    if (u === 'millisecond') {
      return this.clone();
    }
    return this.startOf(unit).add(1, (u === 'date' ? 'day' : u) as ManipulateType).subtract(1, 'millisecond');
  }

  isSame(other: DayjsInput, unit: OpUnitType = 'millisecond'): boolean {
    const o = dayjsRef(other).valueOf();
    return this.startOf(unit).valueOf() <= o && o <= this.endOf(unit).valueOf();
  }

  isAfter(other: DayjsInput, unit: OpUnitType = 'millisecond'): boolean {
    return dayjsRef(other).valueOf() < this.startOf(unit).valueOf();
  }

  isBefore(other: DayjsInput, unit: OpUnitType = 'millisecond'): boolean {
    return this.endOf(unit).valueOf() < dayjsRef(other).valueOf();
  }

  isSameOrAfter(other: DayjsInput, unit: OpUnitType = 'millisecond'): boolean {
    return this.isSame(other, unit) || this.isAfter(other, unit);
  }

  isSameOrBefore(other: DayjsInput, unit: OpUnitType = 'millisecond'): boolean {
    return this.isSame(other, unit) || this.isBefore(other, unit);
  }

  isBetween(from: DayjsInput, to: DayjsInput, unit: OpUnitType = 'millisecond', inclusivity = '()'): boolean {
    const afterFrom = inclusivity[0] === '(' ? this.isAfter(from, unit) : !this.isBefore(from, unit);
    const beforeTo = inclusivity[1] === ')' ? this.isBefore(to, unit) : !this.isAfter(to, unit);
    return afterFrom && beforeTo;
  }

  isoWeek(): number {
    const d = new Date(Date.UTC(this.$d.getFullYear(), this.$d.getMonth(), this.$d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - yearStart) / 86400000 + 1) / 7);
  }

  format(formatStr = 'YYYY-MM-DDTHH:mm:ssZ'): string {
    if (!this.isValid()) {
      return 'Invalid Date';
    }
    const d = this.$d;
    const hours = d.getHours();
    const h12 = hours % 12 || 12;
    const offset = -d.getTimezoneOffset();
    const offsetStr = (sep: string) =>
      `${offset >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(offset) / 60))}${sep}${pad(Math.abs(offset) % 60)}`;

    return formatStr.replace(FORMAT_TOKENS, (match, escaped) => {
      if (escaped !== undefined) {
        return escaped;
      }
      switch (match) {
        case 'YYYY': return pad(d.getFullYear(), 4);
        case 'YY': return pad(d.getFullYear() % 100);
        case 'MMMM': return monthName(this.$locale, d.getMonth(), 'long');
        case 'MMM': return monthName(this.$locale, d.getMonth(), 'short');
        case 'MM': return pad(d.getMonth() + 1);
        case 'M': return String(d.getMonth() + 1);
        case 'DD': return pad(d.getDate());
        case 'D': return String(d.getDate());
        case 'dddd': return weekdayName(this.$locale, d.getDay(), 'long');
        case 'ddd': return weekdayName(this.$locale, d.getDay(), 'short');
        case 'dd': return weekdayName(this.$locale, d.getDay(), 'short').slice(0, 2);
        case 'd': return String(d.getDay());
        case 'HH': return pad(hours);
        case 'H': return String(hours);
        case 'hh': return pad(h12);
        case 'h': return String(h12);
        case 'mm': return pad(d.getMinutes());
        case 'm': return String(d.getMinutes());
        case 'ss': return pad(d.getSeconds());
        case 's': return String(d.getSeconds());
        case 'SSS': return pad(d.getMilliseconds(), 3);
        case 'ZZ': return offsetStr('');
        case 'Z': return offsetStr(':');
        case 'A': return hours < 12 ? 'AM' : 'PM';
        case 'a': return hours < 12 ? 'am' : 'pm';
        default: return match;
      }
    });
  }

  private addMonths(amount: number): Dayjs {
    const d = new Date(this.$d.getTime());
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + amount);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return new Dayjs(d, this.$locale);
  }

  private accessor(unit: NormalizedUnit, value: number | undefined): number | Dayjs {
    const d = this.$d;
    if (value === undefined) {
      switch (unit) {
        case 'year': return d.getFullYear();
        case 'month': return d.getMonth();
        case 'date': return d.getDate();
        case 'day': return d.getDay();
        case 'hour': return d.getHours();
        case 'minute': return d.getMinutes();
        case 'second': return d.getSeconds();
        default: return d.getMilliseconds();
      }
    }
    const res = new Date(d.getTime());
    switch (unit) {
      case 'year': {
        const day = res.getDate();
        res.setDate(1);
        res.setFullYear(value);
        res.setDate(Math.min(day, new Date(res.getFullYear(), res.getMonth() + 1, 0).getDate()));
        break;
      }
      case 'month': {
        const day = res.getDate();
        res.setDate(1);
        res.setMonth(value);
        res.setDate(Math.min(day, new Date(res.getFullYear(), res.getMonth() + 1, 0).getDate()));
        break;
      }
      case 'date': res.setDate(value); break;
      case 'day': res.setDate(res.getDate() + (value - res.getDay())); break;
      case 'hour': res.setHours(value); break;
      case 'minute': res.setMinutes(value); break;
      case 'second': res.setSeconds(value); break;
      default: res.setMilliseconds(value);
    }
    return new Dayjs(res, this.$locale);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseWithFormat(input: string, format: string, locale: string): Date {
  const invalid = new Date(NaN);
  const groups: string[] = [];
  let pattern = '';
  let lastIndex = 0;
  const names = (style: 'long' | 'short') =>
    Array.from({length: 12}, (_, i) => monthName(locale, i, style));

  format.replace(FORMAT_TOKENS, (match: string, escaped: string, offset: number) => {
    pattern += escapeRegExp(format.slice(lastIndex, offset));
    lastIndex = offset + match.length;
    if (escaped !== undefined) {
      pattern += escapeRegExp(escaped);
      return match;
    }
    switch (match) {
      case 'YYYY': pattern += '(\\d{4})'; break;
      case 'SSS': pattern += '(\\d{3})'; break;
      case 'MMM': pattern += `(${names('short').map(escapeRegExp).join('|')})`; break;
      case 'MMMM': pattern += `(${names('long').map(escapeRegExp).join('|')})`; break;
      case 'A':
      case 'a': pattern += '([AaPp][Mm])'; break;
      case 'Z':
      case 'ZZ': pattern += '([+-]\\d\\d:?\\d\\d|Z)'; break;
      case 'dddd':
      case 'ddd':
      case 'dd': pattern += '(\\S+)'; break;
      case 'd': pattern += '(\\d)'; break;
      default: pattern += '(\\d\\d?)';
    }
    groups.push(match);
    return match;
  });
  pattern += escapeRegExp(format.slice(lastIndex));

  const result = new RegExp(`^${pattern}$`).exec(input);
  if (!result) {
    return invalid;
  }

  let Y = 0, M = 0, D = 0, h = 0, m = 0, s = 0, ms = 0;
  let pm: boolean | null = null;
  let zone: number | null = null;
  for (let i = 0; i < groups.length; i++) {
    const val = result[i + 1];
    switch (groups[i]) {
      case 'YYYY': Y = +val; break;
      case 'YY': Y = +val + (+val > 68 ? 1900 : 2000); break;
      case 'M':
      case 'MM': M = +val; break;
      case 'MMM': M = names('short').indexOf(val) + 1; break;
      case 'MMMM': M = names('long').indexOf(val) + 1; break;
      case 'D':
      case 'DD': D = +val; break;
      case 'H':
      case 'HH':
      case 'h':
      case 'hh': h = +val; break;
      case 'm':
      case 'mm': m = +val; break;
      case 's':
      case 'ss': s = +val; break;
      case 'SSS': ms = +val; break;
      case 'A':
      case 'a': pm = val.toLowerCase() === 'pm'; break;
      case 'Z':
      case 'ZZ':
        if (val === 'Z') {
          zone = 0;
        } else {
          const digits = val.replace(':', '');
          zone = (val[0] === '-' ? -1 : 1) * (+digits.slice(1, 3) * 60 + +digits.slice(3, 5));
        }
        break;
      default: break;
    }
  }
  if (pm !== null) {
    h = (h % 12) + (pm ? 12 : 0);
  }

  const now = new Date();
  const day = D || ((!Y && !M) ? now.getDate() : 1);
  const year = Y || now.getFullYear();
  const month = M > 0 ? M - 1 : (Y ? 0 : now.getMonth());

  if (zone !== null) {
    return new Date(Date.UTC(year, month, day, h, m - zone, s, ms));
  }
  const date = new Date(year, month, day, h, m, s, ms);
  if (year < 100) {
    date.setFullYear(year);
  }
  return date;
}

function parseIso(input: string): Date {
  if (/Z$/i.test(input) || (/[Tt]/.test(input) && /[+-]\d\d:?\d\d$/.test(input))) {
    return new Date(input);
  }
  const d = ISO_PARSE.exec(input);
  if (d) {
    const ms = d[7] ? +d[7].substring(0, 3).padEnd(3, '0') : 0;
    return new Date(+d[1], (+d[2] || 1) - 1, +d[3] || 1, +d[4] || 0, +d[5] || 0, +d[6] || 0, ms);
  }
  return new Date(input);
}

export interface DayjsFactory {
  (date?: DayjsInput, format?: string, strict?: boolean): Dayjs;

  isDayjs(value: unknown): value is Dayjs;
}

export const dayjsRef: DayjsFactory = Object.assign(
  (date?: DayjsInput, format?: string, strict?: boolean): Dayjs => {
    if (date instanceof Dayjs) {
      return date.clone();
    }
    if (date === null) {
      return new Dayjs(new Date(NaN));
    }
    if (date === undefined) {
      return new Dayjs(new Date());
    }
    if (date instanceof Date) {
      return new Dayjs(new Date(date.getTime()));
    }
    if (typeof date === 'string') {
      if (format) {
        const parsed = new Dayjs(parseWithFormat(date, format, currentLocale));
        return strict && parsed.isValid() && parsed.format(format) !== date ? new Dayjs(new Date(NaN)) : parsed;
      }
      return new Dayjs(parseIso(date));
    }
    return new Dayjs(new Date(date));
  },
  {isDayjs: (value: unknown): value is Dayjs => value instanceof Dayjs}
);
