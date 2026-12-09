import {Injectable} from '@angular/core';
import {environment} from '../../../../../environments/environment';

type GoogleAnalyticsEvent = (
  command: 'event',
  action: 'send',
  parameters: {event_category: string; event_label: string; value: number | null}
) => void;

declare global {
  interface Window {
    gtag?: GoogleAnalyticsEvent;
  }
}

@Injectable({
  providedIn: 'root'
})
export class GaService {

  public emitEvent(eventCategory: string,
                   eventLabel: string,
                   eventValue: number | null = null) {
    if (environment.production && window.gtag) {
      window.gtag('event', 'send', {
        event_category: eventCategory,
        event_label: eventLabel,
        value: eventValue
      });
    }
  }
}
