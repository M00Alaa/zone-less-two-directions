import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from '../shared/icon';
import { CountUp } from '../shared/count-up';
import { Magnetic } from '../shared/magnetic';
import { RtlDemo } from '../shared/rtl-demo';
import { SeoService } from '../core/seo.service';
import { I18n } from '../core/i18n.service';
import { finePointer, motionAllowed } from '../core/motion';
import { EXPERIENCE, PROFILE, PROJECTS, SITE, STATS } from '../data/profile';
import { MARQUEE, ROLE_LINE, TWO } from '../data/two';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, CountUp, Magnetic, RtlDemo, NgOptimizedImage, NgTemplateOutlet],
  template: `
    @let ui = i.ui();
    @let c = ui.common;
    <!-- ===== Hero: two role lines enter from opposite edges and merge into the name ===== -->
    <section class="hero" aria-labelledby="hero-name">
      <div class="hero__ghost" aria-hidden="true">
        <span [attr.dir]="otherDir()">{{ otherName() }}</span>
      </div>
      <div class="wrap hero__grid">
        <p class="hero__status"><span class="pulse" aria-hidden="true"></span>{{ ui.home.status }}</p>
        <p class="hero__kicker mono" dir="ltr">{{ i.t(t.heroKicker) }}</p>

        <p class="hero__line hero__line--en" style="view-transition-name: vt-role-en">
          <span class="hero__type" lang="en" dir="ltr">{{ role.en }}<span class="hero__caret" aria-hidden="true"></span></span>
          <span class="hero__rule" aria-hidden="true"></span>
        </p>

        <h1 id="hero-name" class="hero__name">
          <span class="hero__word hero__word--a" style="view-transition-name: vt-name-a">{{ nameParts()[0] }}</span>
          <span class="hero__word hero__word--b" style="view-transition-name: vt-name-b">{{ nameParts()[1] }}</span>
          <span class="sr-only"> — {{ i.t(p.role) }}</span>
        </h1>

        <p class="hero__line hero__line--ar" style="view-transition-name: vt-role-ar">
          <span class="hero__type" lang="ar" dir="rtl">{{ role.ar }}<span class="hero__caret" aria-hidden="true"></span></span>
          <span class="hero__rule" aria-hidden="true"></span>
        </p>

        <div class="hero__foot">
          <p class="hero__lead">{{ i.t(p.tagline) }}</p>
          <div class="hero__cta">
            <a [routerLink]="i.link('/work')" class="pill pill--solid" appMagnetic style="view-transition-name: vt-cta-a">
              <span class="magnetic__inner">{{ c.viewWork }} <app-icon name="arrow" [size]="18" /></span>
            </a>
            <a [href]="cv" class="pill" download appMagnetic style="view-transition-name: vt-cta-b">
              <span class="magnetic__inner"><app-icon name="download" [size]="17" /> {{ c.downloadCv }}</span>
            </a>
          </div>
        </div>
        <p class="hero__scroll mono" aria-hidden="true"><span class="hero__scroll-bar"></span>{{ i.t(t.scroll) }}</p>
      </div>
    </section>

    <!-- ===== Marquee: each row flows in its language's reading direction; scroll velocity skews it ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="marquee" aria-label="Stack" data-marquee>
      @for (row of marquee; track $index) {
        <div class="mq" [class.mq--rev]="row.lang === 'ar'" [class.mq--outline]="row.outline" aria-hidden="true">
          <div class="mq__track" dir="ltr">
            @for (copy of [0, 1]; track copy) {
              <div class="mq__set">
                @for (w of row.items; track w) {
                  <span class="mq__item" [attr.lang]="row.lang" [attr.dir]="row.lang === 'ar' ? 'rtl' : 'ltr'">{{ w }}</span>
                  <span class="mq__star">✦</span>
                }
              </div>
            }
          </div>
        </div>
      }
      <p class="sr-only">{{ srStack }}</p>
    </section>
    }

    <!-- ===== Manifesto: words light up as you scroll (split by word, Arabic stays joined) ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="wrap manifesto" aria-labelledby="mf-title">
      <p class="kicker" id="mf-title">{{ i.t(t.manifestoEyebrow) }}</p>
      <p class="manifesto__text" data-words>
        @for (w of manifestoWords(); track $index) {<span class="mf-w" [class.mf-w--hot]="hot.test(w)">{{ w }}</span>{{ ' ' }}
        }
      </p>
      <dl class="tstats">
        @for (s of stats; track s.value) {
          <div class="tstat">
            <dt class="tstat__label">{{ i.t(s.label) }}</dt>
            <dd class="tstat__num"><app-count-up [value]="s.value" [suffix]="s.suffix" /></dd>
          </div>
        }
      </dl>
    </section>
    }

    <!-- ===== Work index: rows slide in from the reading-start side; hover shows the real screenshot ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="wrap work" aria-labelledby="work-title">
      <header class="sec-head">
        <p class="kicker">{{ i.t(t.workEyebrow) }}</p>
        <h2 id="work-title" class="sec-title" data-words-rise>@for (w of words(i.t(t.workTitle)); track $index) {<span class="sw"><span class="sw__i">{{ w }}</span></span>{{ ' ' }}
        }</h2>
      </header>
      <ol class="idx" (pointerleave)="active.set(-1)">
        @for (pr of projects; track pr.slug; let n = $index) {
          <li class="idx__item" data-slide (pointerenter)="active.set(pr.image ? n : -1)">
            @if (pr.caseStudy) {
              <a class="idx__row" [routerLink]="i.link(pr.caseStudy)">
                <ng-container *ngTemplateOutlet="row; context: { $implicit: pr, n: n }" />
                <span class="idx__go"><span class="idx__go-label">{{ c.caseStudy }}</span><app-icon name="arrow" [size]="22" /></span>
              </a>
            } @else if (pr.url) {
              <a class="idx__row" [href]="pr.url" target="_blank" rel="noopener">
                <ng-container *ngTemplateOutlet="row; context: { $implicit: pr, n: n }" />
                <span class="idx__go"><span class="idx__go-label">{{ pr.urlLabel }}</span><app-icon name="external" [size]="20" /></span>
                <span class="sr-only">{{ c.newTab }}</span>
              </a>
            } @else {
              <div class="idx__row idx__row--static">
                <ng-container *ngTemplateOutlet="row; context: { $implicit: pr, n: n }" />
                <span class="idx__go"></span>
              </div>
            }
          </li>
        }
      </ol>
      <ng-template #row let-pr let-n="n">
        <span class="idx__n mono" dir="ltr">{{ n + 1 < 10 ? '0' : '' }}{{ n + 1 }}</span>
        <span class="idx__main">
          <span class="idx__name">{{ i.t(pr.name) }}</span>
          <span class="idx__type">{{ i.t(pr.type) }}</span>
        </span>
        <span class="idx__stack mono" dir="ltr">{{ pr.stack.slice(0, 3).join(' · ') }}</span>
      </ng-template>
      <div class="idx__preview" aria-hidden="true" [class.is-on]="active() >= 0">
        @for (pr of projects; track pr.slug; let n = $index) {
          @if (pr.image) {
            <img [src]="pr.image + '-640.webp'" width="640" height="357" alt="" loading="lazy" decoding="async" [class.is-on]="active() === n" />
          }
        }
      </div>
      <p class="work__more"><a class="link-line" [routerLink]="i.link('/work')">{{ ui.home.allProjects }} <app-icon name="arrow" [size]="16" /></a></p>
    </section>
    }

    <!-- ===== RTL case study: live LTR <-> RTL dashboard ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="rtl-case" aria-labelledby="demo-title">
      <div class="wrap rtl-case__grid">
        <div class="rtl-case__copy">
          <p class="kicker">{{ i.t(t.demoEyebrow) }}</p>
          <h2 id="demo-title" class="sec-title" data-words-rise>@for (w of words(i.t(t.demoTitle)); track $index) {<span class="sw"><span class="sw__i">{{ w }}</span></span>{{ ' ' }}
        }</h2>
          <p class="rtl-case__lead">{{ i.t(t.demoLead) }}</p>
          <ul class="rtl-case__points">
            @for (pt of t.demoPoints; track $index) {
              <li>
                <span class="mono rtl-case__n" dir="ltr">0{{ $index + 1 }}</span>
                <span>@if (pt.code) {<code class="rtl-case__code" dir="ltr">{{ pt.code }}</code> }{{ i.t(pt.text) }}</span>
              </li>
            }
          </ul>
          <a class="link-line" [routerLink]="i.link('/work/vult')">{{ i.t(t.demoCase) }} <app-icon name="arrow" [size]="16" /></a>
        </div>
        <app-rtl-demo />
      </div>
    </section>
    }

    <!-- ===== Experience ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="wrap exp" aria-labelledby="exp-title">
      <header class="sec-head">
        <p class="kicker">{{ i.t(t.expEyebrow) }}</p>
        <h2 id="exp-title" class="sec-title" data-words-rise>@for (w of words(i.t(t.expTitle)); track $index) {<span class="sw"><span class="sw__i">{{ w }}</span></span>{{ ' ' }}
        }</h2>
      </header>
      <ol class="exp__list">
        @for (job of jobs; track $index) {
          <li class="exp__item" data-slide>
            <span class="exp__period mono">{{ i.t(job.period) }}</span>
            <span class="exp__company">{{ i.t(job.company) }}</span>
            <span class="exp__role">{{ i.t(job.role) }} · {{ i.t(job.where) }}</span>
            <p class="exp__summary">{{ i.t(job.summary) }}</p>
          </li>
        }
      </ol>
      <p><a class="link-line" [routerLink]="i.link('/experience')">{{ i.t(t.expMore) }} <app-icon name="arrow" [size]="16" /></a></p>
    </section>
    }

    <!-- ===== About ===== -->
    @defer (on immediate; hydrate on viewport) {
    <section class="wrap about-strip" aria-labelledby="about-title">
      <figure class="about-strip__photo" data-parallax>
        <img [ngSrc]="p.photo" ngSrcset="480w, 960w" sizes="(max-width: 760px) 80vw, 420px" width="960" height="1200" [alt]="i.t(p.name)" />
      </figure>
      <div class="about-strip__copy">
        <p class="kicker">{{ i.t(t.aboutEyebrow) }}</p>
        <h2 id="about-title" class="sec-title" data-words-rise>@for (w of words(ui.about.titleA + ui.about.titleB); track $index) {<span class="sw"><span class="sw__i">{{ w }}</span></span>{{ ' ' }}
        }</h2>
        <p class="muted">{{ ui.about.p1 }}</p>
        <dl class="facts-list">
          @for (f of ui.about.facts; track f.label) {
            <div><dt class="mono">{{ f.label }}</dt><dd>{{ f.value }}</dd></div>
          }
        </dl>
        <a class="link-line" [routerLink]="i.link('/about')">{{ i.t(t.aboutMore) }} <app-icon name="arrow" [size]="16" /></a>
      </div>
    </section>
    }
  `,
})
export class HomePage {
  protected readonly i = inject(I18n);
  protected readonly p = PROFILE;
  protected readonly t = TWO;
  protected readonly role = ROLE_LINE;
  protected readonly cv = SITE.cvPath;
  protected readonly stats = STATS;
  protected readonly projects = PROJECTS;
  protected readonly jobs = EXPERIENCE;
  protected readonly marquee = MARQUEE;
  protected readonly srStack = MARQUEE.map((r) => r.items.join(', ')).join('. ');
  protected readonly active = signal(-1);
  /** Words that carry the idea get the accent. */
  protected readonly hot = /^(Angular|both|ways|الاتجاهين)$/;
  protected readonly nameParts = computed(() => {
    const [a, ...rest] = this.i.t(PROFILE.name).split(' ');
    return [a, rest.join(' ')];
  });
  protected readonly otherName = computed(() => PROFILE.name[this.i.lang() === 'ar' ? 'en' : 'ar']);
  protected readonly otherDir = computed(() => (this.i.lang() === 'ar' ? 'ltr' : 'rtl'));
  /** Split by word only: Arabic letters must stay joined. */
  protected words(text: string): string[] {
    return text.split(' ').filter(Boolean);
  }

  protected readonly manifestoWords = computed(() => this.i.t(TWO.manifesto).split(' '));

  constructor() {
    const seo = this.i.ui().seo.home;
    inject(SeoService).set({ title: seo.title, description: seo.description, path: '/' });

    // Screenshot preview that trails the cursor over the work index (desktop only).
    const host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroyRef = inject(DestroyRef);
    const allowed = motionAllowed();
    afterNextRender(() => {
      if (!allowed || !finePointer()) return;
      const list = host.querySelector<HTMLElement>('.idx');
      const preview = host.querySelector<HTMLElement>('.idx__preview');
      if (!list || !preview) return;
      let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
      const loop = () => {
        const dx = tx - x;
        x += dx * 0.14;
        y += (ty - y) * 0.14;
        const tilt = Math.max(-8, Math.min(8, dx * 0.04));
        preview.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0;
      };
      const move = (e: PointerEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!raf) raf = requestAnimationFrame(loop);
      };
      list.addEventListener('pointermove', move, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        list.removeEventListener('pointermove', move);
      });
    });
  }
}
