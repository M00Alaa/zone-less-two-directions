import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { finePointer, motionAllowed } from '../core/motion';

/**
 * Magnetic hover (mouse/trackpad only, never under reduced motion): the element leans
 * toward the cursor and its inner label a little further, then springs back on leave.
 * Transforms only, one rAF per frame while active.
 */
@Directive({ selector: '[appMagnetic]', host: { class: 'magnetic' } })
export class Magnetic {
  /** Pull strength (fraction of the cursor offset). */
  readonly appMagnetic = input<number | string>('');

  constructor() {
    const el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
    const destroyRef = inject(DestroyRef);
    const allowed = motionAllowed();

    afterNextRender(() => {
      if (!allowed || !finePointer()) return;
      const strength = Number(this.appMagnetic()) || 0.35;
      const inner = el.querySelector<HTMLElement>('.magnetic__inner');
      let raf = 0;
      let tx = 0, ty = 0, x = 0, y = 0;
      const loop = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        if (inner) inner.style.transform = `translate3d(${(x * 0.45).toFixed(2)}px, ${(y * 0.45).toFixed(2)}px, 0)`;
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(loop) : 0;
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - (r.left + r.width / 2)) * strength;
        ty = (e.clientY - (r.top + r.height / 2)) * strength;
        kick();
      };
      const leave = () => { tx = 0; ty = 0; kick(); };
      el.addEventListener('pointermove', move, { passive: true });
      el.addEventListener('pointerleave', leave, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(raf);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      });
    });
  }
}
