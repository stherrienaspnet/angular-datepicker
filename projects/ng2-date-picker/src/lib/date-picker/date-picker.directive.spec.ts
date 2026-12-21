import {UtilsService} from '../common/services/utils/utils.service';
import {DatePickerDirective} from './date-picker.directive';
import {Component, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {ComponentFixture, inject, TestBed} from '@angular/core/testing';
import {DpDatePickerModule} from '../date-picker.module';
import {IDatePickerDirectiveConfig} from './date-picker-directive-config.model';

@Component({
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class TestComponent {
}

@Component({
  template: '<form [formGroup]="form"><input [dpDayPicker]="config" formControlName="date"></form>',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DpDatePickerModule, ReactiveFormsModule]
})
class DirectiveHostComponent {
  @ViewChild(DatePickerDirective) directive!: DatePickerDirective;
  config: IDatePickerDirectiveConfig = {
    format: 'DD-MM-YYYY',
    disableKeypress: true
  };
  form = new FormGroup({
    date: new FormControl('14-01-1987')
  });
}

describe('Directive: DpDayPicker', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TestComponent],
      providers: [UtilsService]
    });
  });

  const directive = new DatePickerDirective(null!, null!, null!, null!);

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should check UtilsService.closestParent', inject([UtilsService], (service: UtilsService) => {
    const root = TestBed.createComponent(TestComponent).nativeElement;
    root.innerHTML = `
      <div id="top">
        <span class="wrapper">
          <input type="text" />
        </span>
      </div>
      `;
    const inputElement = root.querySelector('input');

    const wrapperElement = service.closestParent(inputElement, '.wrapper');
    expect(wrapperElement!.tagName).toBe('SPAN');
    expect(wrapperElement!.className).toBe('wrapper');

    const topElement = service.closestParent(inputElement, '#top');
    expect(topElement!.tagName).toBe('DIV');
    expect(topElement!.id).toBe('top');

    const notFoundElement = service.closestParent(inputElement, '.notFound');
    expect(notFoundElement).toBeUndefined();
  }));
});

describe('Directive: DpDayPicker host integration', () => {
  let fixture: ComponentFixture<DirectiveHostComponent>;
  let host: DirectiveHostComponent;
  let consoleWarnSpy: jasmine.Spy;

  beforeEach(async () => {
    consoleWarnSpy = spyOn(console, 'warn');
    await TestBed.configureTestingModule({
      imports: [DirectiveHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DirectiveHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    consoleWarnSpy.and.callThrough();
  });

  it('creates the picker, wires its API and applies input configuration', () => {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const open = jasmine.createSpy('open');
    const close = jasmine.createSpy('close');

    expect(host.directive.datePicker).toBeTruthy();
    expect(host.directive.api).toBe(host.directive.datePicker.api);
    expect(host.directive.datePicker.componentConfig.hideInputContainer).toBe(true);
    expect(input.hasAttribute('readonly')).toBe(true);

    host.directive.open.subscribe(open);
    host.directive.close.subscribe(close);
    host.directive.api.open();
    expect(host.directive.datePicker.areCalendarsShown).toBe(true);
    expect(open).toHaveBeenCalledTimes(1);

    host.directive.api.close();
    expect(host.directive.datePicker.areCalendarsShown).toBe(false);
    expect(close).toHaveBeenCalledTimes(1);

    host.config = {...host.config, disableKeypress: false};
    fixture.detectChanges();
    expect(input.hasAttribute('readonly')).toBe(false);
  });

  it('keeps the internal ngModel controls standalone in a reactive form', () => {
    expect(
      consoleWarnSpy.calls
        .allArgs()
        .some(([message]) => typeof message === 'string' && message.includes('NG01354'))
    ).toBeFalse();
  });

  it('synchronizes form-control changes with the dynamically created picker', () => {
    host.form.controls.date.setValue('17-01-1987');

    expect(host.directive.datePicker.inputElementValue).toBe('17-01-1987');
    expect(host.directive.datePicker.selected[0].format('DD-MM-YYYY')).toBe('17-01-1987');
  });
});
