import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { PROFILE, SITE } from '../data/profile';
import { TWO } from '../data/two';
import { I18n } from '../core/i18n.service';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, Magnetic],
  template: `
    @let ui = i.ui().footer;
    <footer class="ftr">
      <div class="wrap ftr__top">
        <p class="kicker">{{ i.t(t.contactKicker) }}</p>
        <a class="ftr__big" [routerLink]="i.link('/contact')">
          <span class="ftr__big-main" data-split>{{ i.t(t.contactBig) }}</span>
          <span class="ftr__big-arrow" aria-hidden="true"><app-icon name="arrow" [size]="64" /></span>
        </a>
        <div class="ftr__ghost" aria-hidden="true">
          <div class="ftr__ghost-track" [attr.dir]="otherDir()">
            @for (n of reps; track n) {
              <span>{{ otherTalk() }}</span><span class="ftr__dot">✦</span>
            }
          </div>
        </div>
      </div>

      <div class="wrap ftr__grid">
        <div class="ftr__cta">
          <a class="orb-btn" appMagnetic="0.4" [routerLink]="i.link('/contact')">
            <span class="magnetic__inner">{{ ui.getInTouch }}</span>
          </a>
          <div>
            <p class="ftr__lead">{{ ui.title }}</p>
            <p class="muted">{{ ui.open }} {{ i.t(p.location) }} ({{ p.timezone }}).</p>
            <div class="ftr__mail">
              <a class="ftr__email" [href]="'mailto:' + p.email" dir="ltr">{{ p.email }}</a>
              <button type="button" class="chip-btn" (click)="copy()">
                <app-icon [name]="copied() ? 'check' : 'copy'" [size]="15" /> {{ copied() ? i.t(t.copied) : i.t(t.copyEmail) }}
              </button>
            </div>
          </div>
        </div>
        <ul class="ftr__links" [attr.aria-label]="ui.elsewhere">
          <li><a [href]="p.links.linkedin" target="_blank" rel="noopener"><span>LinkedIn</span><app-icon name="external" [size]="15" /></a></li>
          <li><a [href]="p.links.github" target="_blank" rel="noopener"><span>GitHub</span><app-icon name="external" [size]="15" /></a></li>
          <li><a [href]="p.links.x" target="_blank" rel="noopener"><span dir="ltr">X {{ p.links.xHandle }}</span><app-icon name="external" [size]="15" /></a></li>
          <li><a [href]="cv" download><span>{{ ui.downloadCv }}</span><app-icon name="download" [size]="15" /></a></li>
        </ul>
      </div>

      <div class="wrap ftr__base">
        <p>© {{ year }} {{ i.t(p.name) }}</p>
        <p class="mono">{{ ui.builtWith }} <span class="accent">zoneless</span> {{ ui.builtTail }}</p>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly i = inject(I18n);
  protected readonly p = PROFILE;
  protected readonly t = TWO;
  protected readonly cv = SITE.cvPath;
  protected readonly year = new Date().getFullYear();
  protected readonly reps = Array.from({ length: 16 }, (_, n) => n);
  protected readonly copied = signal(false);
  protected readonly otherTalk = computed(() => TWO.contactBig[this.i.lang() === 'ar' ? 'en' : 'ar']);
  protected readonly otherDir = computed(() => (this.i.lang() === 'ar' ? 'ltr' : 'rtl'));

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.p.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      location.href = 'mailto:' + this.p.email;
    }
  }
}
