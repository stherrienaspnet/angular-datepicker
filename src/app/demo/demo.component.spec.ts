import {ComponentFixture, TestBed} from '@angular/core/testing';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {DemoComponent} from './demo.component';
import {GaService} from './common/services/ga/ga.service';
import {DatePickerComponent} from '../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.component';
import {DatePickerDirective} from '../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.directive';
import {IDpDayPickerApi} from '../../../projects/ng2-date-picker/src/lib/date-picker/date-picker.api';
import {dayjsRef} from '../../../projects/ng2-date-picker/src/lib/common/dayjs/dayjs.ref';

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

describe('Component: Demo', () => {
  let component: DemoComponent;
  let fixture: ComponentFixture<DemoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DemoComponent],
      providers: [GaService],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DemoComponent);
    component = fixture.componentInstance;
  });

  it('should create an instance', () => {
    expect(component).toBeTruthy();
  });

  it('should revalidate the demo control when date constraints change', () => {
    component.required = true;
    component.config = {...component.config, format: 'DD-MM-YYYY'};
    fixture.detectChanges();

    const control = component.formGroup.get('datePicker')!;
    expect(control.errors).toEqual({required: true});

    component.validationMinDate = dayjsRef('10-10-2024', 'DD-MM-YYYY');
    component.validationMaxDate = dayjsRef('20-10-2024', 'DD-MM-YYYY');
    component.validatorsChanged();

    control.setValue('09-10-2024');
    expect(control.errors).toEqual({minDate: 'minDate Invalid'});

    control.setValue('15-10-2024');
    expect(control.errors).toBeNull();

    control.setValue('21-10-2024');
    expect(control.errors).toEqual({maxDate: 'maxDate Invalid'});
  });

  it('should delegate calendar actions to the active picker', () => {
    const api: IDpDayPickerApi = {
      open: jasmine.createSpy('open'),
      close: jasmine.createSpy('close'),
      moveCalendarTo: jasmine.createSpy('moveCalendarTo')
    };

    component.dateComponent = createDatePicker(api);
    component.openCalendar();
    component.closeCalendar();
    expect(api.open).toHaveBeenCalled();
    expect(api.close).toHaveBeenCalled();

    component.dateComponent = undefined;
    component.datePickerDirective = createDatePickerDirective(api);
    component.openCalendar();
    component.closeCalendar();
    expect(api.open).toHaveBeenCalledTimes(2);
    expect(api.close).toHaveBeenCalledTimes(2);
  });
});
