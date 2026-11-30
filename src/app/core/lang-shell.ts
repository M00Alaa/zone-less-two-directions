import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { I18n } from './i18n.service';
import { Lang } from './lang';

/**
 * Language branch of the route tree ("" = English, "ar" = Arabic).
 * The language is applied when this component is created, i.e. during route activation.
 * That runs inside the View Transition update callback, so the old snapshot still shows the
 * previous direction and the new one the mirrored layout: every named element flies across.
 */
@Component({
  selector: 'app-lang-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  host: { style: 'display: contents' },
  template: `<router-outlet />`,
})
export class LangShell {
  constructor() {
    inject(I18n).setLang(inject(ActivatedRoute).snapshot.data['lang'] as Lang);
  }
}
