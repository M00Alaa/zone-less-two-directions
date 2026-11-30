import { ChangeDetectionStrategy, Component, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { PROFILE, SITE } from '../data/profile';
import { I18n } from '../core/i18n.service';
import { ThemeService } from '../core/theme.service';
import { Lang, localizedPath, neutralPath } from '../core/lang';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, Icon, Magnetic],
  template: `
    @let ui = i.ui().header;
    <a class="skip-link" href="#main">{{ ui.skip }}</a>
    <header class="hdr" [class.is-open]="open()">
      <div class="hdr__bar">
        <a [routerLink]="i.link('/')" class="hdr__logo" [attr.aria-label]="ui.homeAria">
          <span class="hdr__mark" aria-hidden="true"><span>M</span><span class="hdr__mark-ar">م</span></span>
          <span class="hdr__name">{{ i.t(p.name) }}</span>
        </a>

        <nav id="site-nav" class="hdr__nav" [attr.aria-label]="ui.navAria">
          <ul>
            @for (item of nav; track item.key; let idx = $index) {
              <li [style.--i]="idx">
                <a [routerLink]="i.link(item.path)" routerLinkActive="is-active" ariaCurrentWhenActive="page">
                  <span class="hdr__idx" aria-hidden="true">0{{ idx + 1 }}</span>
                  <span class="hdr__label">{{ ui.nav[item.key] }}</span>
                </a>
              </li>
            }
          </ul>
          <a class="hdr__cv" [href]="cv" download><app-icon name="download" [size]="16" /> {{ ui.cv }}</a>
        </nav>

        <div class="hdr__tools" role="group" [attr.aria-label]="ui.toolsAria">
          <a
            class="lang-pill"
            appMagnetic="0.3"
            [routerLink]="altUrl()"
            [attr.hreflang]="other()"
            [attr.lang]="other()"
            (click)="switchLang()"
          >
            <span class="magnetic__inner lang-pill__track" aria-hidden="true">
              <span class="lang-pill__opt" [class.is-on]="i.lang() === 'en'">EN</span>
              <span class="lang-pill__arrows">⇄</span>
              <span class="lang-pill__opt lang-pill__opt--ar" [class.is-on]="i.lang() === 'ar'">ع</span>
            </span>
            <span class="sr-only">{{ ui.langSwitchAria }}</span>
          </a>
          <button
            type="button"
            class="icon-btn theme-btn"
            appMagnetic="0.3"
            [attr.aria-label]="theme.theme() === 'dark' ? ui.themeToLight : ui.themeToDark"
            [title]="theme.theme() === 'dark' ? ui.themeToLight : ui.themeToDark"
            (click)="toggleTheme($event)"
          >
            <span class="magnetic__inner theme-btn__orb" aria-hidden="true"></span>
          </button>
          <button type="button" class="icon-btn menu-btn" [attr.aria-expanded]="open()" aria-controls="site-nav" (click)="open.set(!open())">
            <span class="menu-btn__lines" aria-hidden="true"><i></i><i></i></span>
            <span class="sr-only">{{ open() ? ui.closeMenu : ui.openMenu }}</span>
          </button>
        </div>
      </div>
    </header>
  `,
})
export class Header {
  protected readonly i = inject(I18n);
  protected readonly theme = inject(ThemeService);
  protected readonly open = signal(false);
  protected readonly cv = SITE.cvPath;
  protected readonly p = PROFILE;
  protected readonly nav = [
    { path: '/work', key: 'work' },
    { path: '/experience', key: 'experience' },
    { path: '/skills', key: 'skills' },
    { path: '/about', key: 'about' },
    { path: '/contact', key: 'contact' },
  ] as const;

  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly url = signal(this.router.url);
  protected readonly other = computed<Lang>(() => (this.i.lang() === 'ar' ? 'en' : 'ar'));
  /** Same page in the other language. */
  protected readonly altUrl = computed(() => {
    const path = neutralPath(this.url().split(/[?#]/)[0] || '/');
    return localizedPath(path, this.other());
  });

  constructor() {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        this.url.set((e as NavigationEnd).urlAfterRedirects);
        this.open.set(false);
      });
    effect(() => this.doc.documentElement.classList.toggle('menu-open', this.open()));
  }

  /** Marks the navigation as a language flip (mirrored View Transition, see styles). */
  protected switchLang(): void {
    this.i.remember(this.other());
    const html = this.doc.documentElement;
    if (html.classList.contains('motion')) html.classList.add('lang-vt');
  }

  protected toggleTheme(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.theme.toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  }
}
