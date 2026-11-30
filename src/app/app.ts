import { ChangeDetectionStrategy, Component, afterNextRender, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header';
import { Footer } from './layout/footer';
import { MotionEngine } from './core/motion-engine';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Header, Footer, MotionEngine],
  template: `
    <div class="grain" aria-hidden="true"></div>
    <app-header />
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    @defer (on immediate; hydrate on viewport) {
      <app-footer />
    }
    @defer (when kinetic()) {
      <app-motion />
    }
  `,
})
export class App {
  /**
   * The kinetic layer (GSAP, ScrollTrigger, SplitText, Lenis) is fetched after first paint, on the
   * visitor's first intent (scroll, wheel, touch, pointer, key) or after a quiet period, so it never
   * competes with the hero's first render. The hero intro itself is pure CSS.
   */
  protected readonly kinetic = signal(false);

  constructor() {
    afterNextRender(() => {
      const events = ['scroll', 'wheel', 'touchstart', 'pointermove', 'pointerdown', 'keydown'] as const;
      let timer = 0;
      const go = () => {
        events.forEach((e) => removeEventListener(e, go));
        clearTimeout(timer);
        this.kinetic.set(true);
      };
      events.forEach((e) => addEventListener(e, go, { passive: true, once: true }));
      timer = window.setTimeout(() => requestIdleCallback?.(go) ?? go(), 12000);
    });
  }
}
