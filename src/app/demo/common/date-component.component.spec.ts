import {DatePickerComponent} from '../../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.component';
import {DatePickerDirective} from '../../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.directive';
import {IDpDayPickerApi} from '../../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.api';
import {dayjsRef, getDayjsLocale, setDayjsLocale} from '../../../../projects/ng2-date-picker/src/lib/common/dayjs/dayjs.ref';
import {DateComponent} from './date-component.component';
import {IDatePickerConfig} from '../../../../projects/ng2-date-picker/src/public-api';

class TestDateComponent extends DateComponent {
  config: IDatePickerConfig = {
    format: 'DD-MM-YYYY'
  };

  initializeControl(): void {
    this.control = this.buildForm();
  }
}

function createDatePicker(api: IDpDayPickerApi): DatePickerComponent {
  const picker = Object.create(DatePickerComponent.prototype) as DatePickerComponent;
  picker.api = api;
  return picker;
}

function createDatePickerDirective(api: IDpDayPickerApi): DatePickerDirective {
  const directive = Object.create(DatePickerDirective.prototype) as DatePickerDirective;
  directive.api = api;
  return directive;
}

describe('DateComponent', () => {
  it('should validate required and date-range constraints', () => {
    const component = new TestDateComponent();
    component.required = true;
    component.validationMinDate = dayjsRef('10-10-2024', 'DD-MM-YYYY');
    component.validationMaxDate = dayjsRef('20-10-2024', 'DD-MM-YYYY');
    component.date = dayjsRef('15-10-2024', 'DD-MM-YYYY');
    component.initializeControl();

    component.control.setValue(null);
    expect(component.control.errors).toEqual({required: true});

    component.control.setValue('09-10-2024');
    expect(component.control.errors).toEqual({minDate: 'minDate Invalid'});

    component.control.setValue('15-10-2024');
    expect(component.control.errors).toBeNull();

    component.control.setValue('21-10-2024');
    expect(component.control.errors).toEqual({maxDate: 'maxDate Invalid'});
  });

  it('should enable and disable its form control with the demo state', () => {
    const component = new TestDateComponent();
    component.initializeControl();

    component.onDisabledChange(true);
    expect(component.control.disabled).toBe(true);

    component.onDisabledChange(false);
    expect(component.control.enabled).toBe(true);
  });

  it('should merge configuration changes and delegate API actions to the active picker', () => {
    const component = new TestDateComponent();
    const api: IDpDayPickerApi = {
      open: jasmine.createSpy('open'),
      close: jasmine.createSpy('close'),
      moveCalendarTo: jasmine.createSpy('moveCalendarTo')
    };

    component.onConfigChange({firstDayOfWeek: 'mo'});
    expect(component.config.format).toBe('DD-MM-YYYY');
    expect(component.config.firstDayOfWeek).toBe('mo');

    component.dateComponent = createDatePicker(api);
    component.openCalendar();
    component.closeCalendar();
    expect(api.open).toHaveBeenCalled();
    expect(api.close).toHaveBeenCalled();

    component.dateComponent = undefined;
    component.dateDirective = createDatePickerDirective(api);
    component.moveCalendarTo(dayjsRef('14-01-1987', 'DD-MM-YYYY'));
    expect(api.moveCalendarTo).toHaveBeenCalledWith(dayjsRef('14-01-1987', 'DD-MM-YYYY'));
  });

  it('should apply and restore the selected date locale', () => {
    const component = new TestDateComponent();
    const initialLocale = getDayjsLocale();

    try {
      component.onLocaleChange('fr');
      expect(component.locale).toBe('fr');
      expect(getDayjsLocale()).toBe('fr');
    } finally {
      setDayjsLocale(initialLocale);
    }
  });
});
