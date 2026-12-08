import {dayjsRef, setDayjsLocale, setDayjsLocaleOverrides} from './dayjs.ref';

describe('dayjsRef', () => {
  afterEach(() => setDayjsLocale('en'));

  it('should parse strictly with a format', () => {
    expect(dayjsRef('13-01-2020', 'DD-MM-YYYY', true).isValid()).toBe(true);
    expect(dayjsRef('31-02-2020', 'DD-MM-YYYY', true).isValid()).toBe(false);
    expect(dayjsRef('13/01/2020', 'DD-MM-YYYY', true).isValid()).toBe(false);
  });

  it('should parse and format 12 hours time', () => {
    expect(dayjsRef('5:33:44 PM', 'h:mm:ss A').format('HH:mm:ss')).toBe('17:33:44');
    expect(dayjsRef('12:05:00 AM', 'hh:mm:ss A').format('HH:mm')).toBe('00:05');
  });

  it('should format tokens and escaped text', () => {
    const d = dayjsRef('2020-01-05');
    expect(d.format('YYYY-MM-DD [at] HH')).toBe('2020-01-05 at 00');
    expect(d.format('MMM, YYYY')).toBe('Jan, 2020');
  });

  it('should clamp day when adding months or setting year', () => {
    expect(dayjsRef('2020-01-31').add(1, 'month').format('YYYY-MM-DD')).toBe('2020-02-29');
    expect(dayjsRef('2020-02-29').year(2021).format('YYYY-MM-DD')).toBe('2021-02-28');
    expect(dayjsRef('2020-02-29').add(1, 'year').format('YYYY-MM-DD')).toBe('2021-02-28');
  });

  it('should compare with units and inclusivity', () => {
    const d = dayjsRef('2020-01-13 10:00:00');
    expect(d.isSame(dayjsRef('2020-01-13 23:00:00'), 'day')).toBe(true);
    expect(d.isSameOrBefore(dayjsRef('2020-01-13'), 'day')).toBe(true);
    expect(d.isAfter(dayjsRef('2020-01-13'), 'day')).toBe(false);
    expect(d.isBetween(dayjsRef('2020-01-13'), dayjsRef('2020-01-20'), 'day', '[]')).toBe(true);
    expect(d.isBetween(dayjsRef('2020-01-13'), dayjsRef('2020-01-20'), 'day', '()')).toBe(false);
  });

  it('should compute start of units, weekday and iso week', () => {
    const d = dayjsRef('2020-01-13');
    expect(d.startOf('month').format('YYYY-MM-DD')).toBe('2020-01-01');
    expect(d.startOf('year').format('YYYY-MM-DD')).toBe('2020-01-01');
    expect(d.day(0).format('YYYY-MM-DD')).toBe('2020-01-12');
    expect(d.isoWeek()).toBe(3);
    expect(dayjsRef('2021-01-03').isoWeek()).toBe(53);
  });

  it('should use locale names and overrides', () => {
    setDayjsLocale('fr');
    expect(dayjsRef('2020-01-13').format('dddd')).toBe('lundi');
    setDayjsLocaleOverrides('fr', {weekdaysShort: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa']});
    expect(dayjsRef('2020-01-13').format('ddd')).toBe('Lu');
  });
});
