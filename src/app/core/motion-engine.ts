import { ChangeDetectionStrategy, Component, DOCUMENT, DestroyRef, afterNextRender, inject } from '@angular/core';
import { Event as RouterEvent, NavigationEnd, NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, filter } from 'rxjs';
import { finePointer, motionAllowed } from './motion';

type Gsap = typeof import('gsap').gsap;

/**
 * Kinetic layer, loaded with @defer (on idle) after first paint and only when motion is allowed.
 * GSAP (+ ScrollTrigger, SplitText) and Lenis are dynamic imports, so none of them is in the
 * initial bundle. Everything here is progressive: the prerendered page is complete without it.
 */
@Component({
  selector: 'app-motion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `<div class="cursor"><span class="cursor__dot"></span><span class="cursor__ring"><span class="cursor__label"></span></span></div>`,
})
export class MotionEngine {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const allowed = motionAllowed();
    const nav$ = this.router.events.pipe(takeUntilDestroyed());
    afterNextRender(() => {
      if (!allowed) return;
      void this.boot(nav$);
    });
  }

  private async boot(nav$: Observable<RouterEvent>): Promise<void> {
    const [{ gsap }, { ScrollTrigger }, { SplitText }, { default: Lenis }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      import('lenis'),
    ]);
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const html = this.doc.documentElement;
    html.classList.add('kinetic');
    const fine = finePointer();

    // ---- Smooth scroll (mouse/trackpad only; touch keeps native momentum) ----
    let lenis: InstanceType<typeof Lenis> | null = null;
    if (fine) {
      lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis!.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // ---- Scroll velocity -> marquee speed/direction + skew ----
    let lastY = scrollY;
    let vel = 0;
    let rate = 1;
    gsap.ticker.add((_t, dt) => {
      const y = scrollY;
      const v = dt > 0 ? ((y - lastY) / dt) * 16 : 0; // px per 16ms frame
      lastY = y;
      vel += (v - vel) * 0.12;
      const target = 1 + Math.max(-6, Math.min(6, vel / 6));
      rate += (target - rate) * 0.1;
      const skew = Math.max(-12, Math.min(12, vel * 0.35));
      html.style.setProperty('--skew', `${skew.toFixed(2)}deg`);
      for (const a of this.marqueeAnims) a.playbackRate = Math.abs(rate) < 0.05 ? 0.05 : rate;
    });

    // ---- Cursor ----
    if (fine) this.cursor(gsap);

    // ---- Per-page timelines, rebuilt on each navigation ----
    let ctx: ReturnType<Gsap['context']> | null = null;
    let first = true;
    const build = () => {
      ctx?.revert();
      ctx = gsap.context(() => this.page(first, gsap, ScrollTrigger, SplitText));
      first = false;
      this.marqueeAnims = [...this.doc.querySelectorAll<HTMLElement>('.mq__track, .ftr__ghost-track')].flatMap((el) => el.getAnimations());
      ScrollTrigger.refresh();
    };
    build();
    nav$.pipe(filter((e) => e instanceof NavigationStart)).subscribe(() => lenis?.stop());
    nav$.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.start();
      // Wait for the new route (and any View Transition) to paint before measuring.
      setTimeout(build, 60);
    });
    // Sections use content-visibility: re-measure triggers when the page height settles.
    let rt = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(rt);
      rt = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(this.doc.body);
    const menu = new MutationObserver(() => (html.classList.contains('menu-open') ? lenis?.stop() : lenis?.start()));
    menu.observe(html, { attributes: true, attributeFilter: ['class'] });
    this.destroyRef.onDestroy(() => {
      menu.disconnect();
      ro.disconnect();
      ctx?.revert();
      lenis?.destroy();
    });
  }

  private marqueeAnims: Animation[] = [];

  private page(first: boolean, gsap: Gsap, ST: typeof import('gsap/ScrollTrigger').ScrollTrigger, Split: typeof import('gsap/SplitText').SplitText): void {
    const doc = this.doc;
    const main = doc.getElementById('main');
    if (!main) return;
    const dir = doc.documentElement.dir === 'rtl' ? -1 : 1;
    const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.92;

    // Kinetic headings, split by WORD (Arabic letters stay joined) with a masked rise.
    // Home titles are pre-split in the template (hydration-safe); inner pages use GSAP SplitText.
    const rise = (words: Element[], trigger: Element | null) =>
      gsap.from(words, {
        yPercent: 118,
        rotate: 5 * dir,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.06,
        ...(trigger ? { scrollTrigger: { trigger, start: 'top 88%', once: true } } : { delay: 0.15 }),
      });
    main.querySelectorAll<HTMLElement>('[data-words-rise]').forEach((el) => {
      if (below(el)) rise([...el.querySelectorAll('.sw__i')], el);
    });
    main.querySelectorAll<HTMLElement>('.page-title, .section__title, .next-case__name').forEach((el) => {
      const entering = !first && el.classList.contains('page-title');
      if (!entering && !below(el)) return;
      const split = Split.create(el, { type: 'words', mask: 'words', wordsClass: 'sw' });
      rise(split.words, entering ? null : el);
    });

    // Manifesto: each word lights up with scroll.
    main.querySelectorAll<HTMLElement>('[data-words]').forEach((el) => {
      gsap.fromTo(
        el.querySelectorAll('.mf-w'),
        { opacity: 0.14 },
        { opacity: 1, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: 0.6 } },
      );
    });

    // Rows slide in from the reading-start side of the current language.
    const slides = [...main.querySelectorAll<HTMLElement>('[data-slide]')].filter(below);
    if (slides.length) {
      gsap.set(slides, { x: -70 * dir, opacity: 0 });
      ST.batch(slides, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { x: 0, opacity: 1, duration: 1.05, ease: 'expo.out', stagger: 0.07, overwrite: true }),
      });
    }

    // Hero: on scroll the two directions pull apart again.
    const hero = main.querySelector<HTMLElement>('.hero');
    if (hero) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 } });
      tl.to(hero.querySelector('.hero__line--en'), { xPercent: -18 * dir, ease: 'none' }, 0)
        .to(hero.querySelector('.hero__line--ar'), { xPercent: 18 * dir, ease: 'none' }, 0)
        .to(hero.querySelector('.hero__word--a'), { xPercent: -10 * dir, ease: 'none' }, 0)
        .to(hero.querySelector('.hero__word--b'), { xPercent: 10 * dir, ease: 'none' }, 0)
        .to(hero.querySelector('.hero__ghost span'), { xPercent: 12 * dir, ease: 'none' }, 0);
      if (finePointer()) {
        const setX = gsap.quickTo(hero, '--mx', { duration: 0.8, ease: 'power3' });
        const setY = gsap.quickTo(hero, '--my', { duration: 0.8, ease: 'power3' });
        hero.addEventListener(
          'pointermove',
          (e) => {
            setX((e.clientX / innerWidth) * 2 - 1);
            setY((e.clientY / innerHeight) * 2 - 1);
          },
          { passive: true },
        );
      }
    }

    // Portrait parallax.
    main.querySelectorAll<HTMLElement>('[data-parallax] img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Footer headline rises in.
    const big = doc.querySelector<HTMLElement>('.ftr__big');
    if (big && below(big)) {
      gsap.from(big, { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: big, start: 'top 95%', once: true } });
    }
  }

  private cursor(gsap: Gsap): void {
    const root = this.doc.querySelector<HTMLElement>('.cursor');
    if (!root) return;
    const dot = root.querySelector<HTMLElement>('.cursor__dot')!;
    const ring = root.querySelector<HTMLElement>('.cursor__ring')!;
    const label = root.querySelector<HTMLElement>('.cursor__label')!;
    const html = this.doc.documentElement;
    html.classList.add('has-cursor');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    const viewText = () => (html.lang === 'ar' ? 'عرض' : 'View');
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        root.classList.add('is-on');
        dx(e.clientX);
        dy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
        const t = e.target as Element | null;
        const row = t?.closest('a.idx__row');
        const link = t?.closest('a, button, input, textarea, select, label, [role="button"]');
        root.classList.toggle('is-view', !!row);
        root.classList.toggle('is-link', !row && !!link);
        label.textContent = row ? viewText() : '';
      },
      { passive: true },
    );
    this.doc.addEventListener('pointerleave', () => root.classList.remove('is-on'));
    addEventListener('pointerdown', () => root.classList.add('is-down'), { passive: true });
    addEventListener('pointerup', () => root.classList.remove('is-down'), { passive: true });
  }
}
