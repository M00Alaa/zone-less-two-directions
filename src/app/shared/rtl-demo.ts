import { ApplicationRef, ChangeDetectionStrategy, Component, DOCUMENT, computed, inject, linkedSignal } from '@angular/core';
import { I18n } from '../core/i18n.service';
import { DEMO, TWO } from '../data/two';

type Dir = 'ltr' | 'rtl';

/**
 * Live LTR <-> RTL dashboard. One markup, logical CSS properties only; flipping `dir`
 * mirrors the whole layout. Where View Transitions exist, every block flies to its mirrored spot.
 */
@Component({
  selector: 'app-rtl-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'rtl-demo' },
  template: `
    <div class="seg" role="group" [attr.aria-label]="i.t(t.demoToggleAria)">
      <button type="button" class="seg__btn" [class.is-on]="dir() === 'ltr'" [attr.aria-pressed]="dir() === 'ltr'" (click)="flip('ltr')">
        <span dir="ltr">LTR</span> <span class="seg__sub">EN</span>
      </button>
      <button type="button" class="seg__btn" [class.is-on]="dir() === 'rtl'" [attr.aria-pressed]="dir() === 'rtl'" (click)="flip('rtl')">
        <span dir="ltr">RTL</span> <span class="seg__sub">ع</span>
      </button>
      <span class="seg__thumb" [class.is-rtl]="dir() === 'rtl'" aria-hidden="true"></span>
    </div>

    <figure class="demo" [attr.dir]="dir()" [attr.lang]="lang()" aria-hidden="true">
      <div class="demo__chrome">
        <i></i><i></i><i></i>
        <code dir="ltr">&lt;html dir="{{ dir() }}" lang="{{ lang() }}"&gt;</code>
      </div>
      <div class="demo__body">
        <aside class="demo__side" style="view-transition-name: demo-side">
          <p class="demo__brand" style="view-transition-name: demo-brand"><span class="demo__logo"></span>{{ d.brand[lang()] }}</p>
          <ul>
            @for (n of d.nav; track $index) {
              <li [class.is-on]="$first" [style.view-transition-name]="'demo-nav-' + $index"><span class="demo__ico"></span>{{ n[lang()] }}</li>
            }
          </ul>
        </aside>
        <div class="demo__main">
          <div class="demo__top">
            <p class="demo__title" style="view-transition-name: demo-title">{{ d.title[lang()] }}</p>
            <p class="demo__search" style="view-transition-name: demo-search"><span class="demo__glass"></span>{{ d.search[lang()] }}</p>
          </div>
          <div class="demo__kpis">
            @for (k of d.kpis; track $index) {
              <div class="demo__kpi" [style.view-transition-name]="'demo-kpi-' + $index">
                <span class="demo__kpi-label">{{ k.label[lang()] }}</span>
                <span class="demo__kpi-row"><b dir="ltr">{{ k.value }}</b><em dir="ltr" [class.is-down]="k.delta.startsWith('−')">{{ k.delta }}</em></span>
              </div>
            }
          </div>
          <div class="demo__chart" style="view-transition-name: demo-chart">
            <p class="demo__sub">{{ d.chart[lang()] }}</p>
            <div class="demo__bars">
              @for (b of d.bars; track $index) {
                <span class="demo__bar"><i [style.height.%]="b"></i><small>{{ d.days[lang()][$index] }}</small></span>
              }
            </div>
          </div>
          <div class="demo__rows" style="view-transition-name: demo-rows">
            <p class="demo__sub">{{ d.rows[lang()] }}</p>
            @for (r of [0, 1, 2]; track r) {
              <div class="demo__row"><span class="demo__ava"></span><span class="demo__line" [style.width.%]="62 - r * 12"></span><span class="demo__pill"></span></div>
            }
          </div>
        </div>
      </div>
      <figcaption class="sr-only">{{ i.t(t.demoNote) }}</figcaption>
    </figure>
    <p class="demo__note mono">{{ i.t(t.demoNote) }}</p>
  `,
})
export class RtlDemo {
  protected readonly i = inject(I18n);
  protected readonly t = TWO;
  protected readonly d = DEMO;
  private readonly app = inject(ApplicationRef);
  private readonly doc = inject(DOCUMENT);
  protected readonly dir = linkedSignal<Dir>(() => this.i.dir());
  protected readonly lang = computed(() => (this.dir() === 'rtl' ? 'ar' : 'en'));

  protected flip(next: Dir): void {
    if (next === this.dir()) return;
    const doc = this.doc as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    const html = this.doc.documentElement;
    const apply = () => {
      this.dir.set(next);
      this.app.tick();
    };
    if (!html.classList.contains('motion') || typeof doc.startViewTransition !== 'function') {
      apply();
      return;
    }
    html.classList.add('demo-vt');
    doc.startViewTransition(apply).finished.finally(() => html.classList.remove('demo-vt'));
  }
}
