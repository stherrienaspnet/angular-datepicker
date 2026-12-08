# @stherrienaspnet/ng2-date-picker

Angular 21 date picker fork without a dayjs dependency.
Based on [angular-datepicker](https://github.com/vlio20/angular-datepicker) by Vlad Ioffe (MIT).

```sh
npm install @stherrienaspnet/ng2-date-picker
```

```ts
import {DpDatePickerModule, setDayjsLocale, setDayjsLocaleOverrides} from '@stherrienaspnet/ng2-date-picker';

setDayjsLocale('fr');
setDayjsLocaleOverrides('fr', {
  weekdaysShort: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa']
});
```

Import `DpDatePickerModule` in your Angular component or module.
Include `@angular/cdk/overlay-prebuilt.css` in your application styles.
The package requires Angular common, core and CDK ^21.1.3.

Dates use the local `Dayjs` and `dayjsRef` exports; no dayjs package or plugins are required.
Month and weekday names use the built-in `Intl` API unless overridden.
Replace access to private date fields with public methods such as `month()` and `year()`.

See the [repository documentation](https://github.com/stherrienaspnet/angular-datepicker#readme)
for configuration and usage.
