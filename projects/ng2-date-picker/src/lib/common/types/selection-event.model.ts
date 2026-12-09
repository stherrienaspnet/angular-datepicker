import {SingleCalendarValue} from './single-calendar-value';
import {UnitType} from '../dayjs/dayjs.ref';
import {SelectEvent} from './selection-event.enum';

export interface ISelectionEvent {
  date: SingleCalendarValue;
  granularity: UnitType | null;
  type: SelectEvent;
}
