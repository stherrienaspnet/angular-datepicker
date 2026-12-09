import {ConfigFormComponent} from './config-form.component';
import {DEF_CONF} from '../common/conts/consts';
import {IDatePickerConfig} from '../../../../projects/ng2-date-picker/src/public-api';
import {Dayjs} from '../../../../projects/ng2-date-picker/src/lib/common/dayjs/dayjs.ref';

function createConfigForm(pickerMode: string): ConfigFormComponent {
  const component = new ConfigFormComponent();
  component.pickerMode = pickerMode;
  component.config = {...DEF_CONF};
  component.ngOnInit();
  return component;
}

describe('ConfigFormComponent', () => {
  it('should expose only the options supported by each picker mode', () => {
    const day = createConfigForm('dayInline');
    expect(day.isValidConfig('firstDayOfWeek')).toBe(true);
    expect(day.isValidConfig('hours24Format')).toBe(false);

    const timeDirective = createConfigForm('timeDirective');
    expect(timeDirective.isValidConfig('hours24Format')).toBe(true);
    expect(timeDirective.isValidConfig('firstDayOfWeek')).toBe(false);
  });

  it('should use the day-time format for the day-time picker mode', () => {
    const component = createConfigForm('daytime');

    expect(component.localFormat).toBe('DD-MM-YYYY HH:mm:ss');
    expect(component.format.value).toBe('DD-MM-YYYY HH:mm:ss');
  });

  it('should emit changed picker settings and move-calendar requests', () => {
    const component = createConfigForm('dayPicker');
    const changes: Partial<IDatePickerConfig>[] = [];
    const movedDates: Dayjs[] = [];
    component.onConfigChange.subscribe((change) => changes.push(change));
    component.moveCalendarTo.subscribe((date) => movedDates.push(date));

    component.format.setValue('YYYY-MM-DD');
    component.openCalendar.emit();
    component.closeCalendar.emit();
    component.moveCalendar();

    expect(changes).toEqual([{format: 'YYYY-MM-DD'}]);
    expect(movedDates.length).toBe(1);
    expect(movedDates[0].format('DD-MM-YYYY')).toBe('14-01-1987');
  });
});
