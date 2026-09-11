import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, summary';

/**
 * Dot-and-ring pointer, the one purely decorative flourish on the site.
 *
 * It exists only where it can do no harm: a fine pointer, no reduced-motion
 * preference, and JavaScript running. It never touches focus styling, so
 * keyboard users are unaffected either way.
 */
@Component({
  selector: 'app-cursor',
  templateUrl: './cursor.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cursor implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly dotRef = viewChild<ElementRef<HTMLElement>>('dot');
  private readonly ringRef = viewChild<ElementRef<HTMLElement>>('ring');

  protected readonly enabled = signal(false);
  protected readonly over = signal(false);
  /** Stays false until the pointer actually moves, so nothing sits at 0,0 on load. */
  protected readonly seen = signal(false);

  private readonly onMove = (event: PointerEvent) => this.move(event);
  private readonly onOver = (event: Event) => this.hover(event, true);
  private readonly onOut = (event: Event) => this.hover(event, false);

  ngOnInit(): void {
    if (!this.isBrowser || !this.eligible()) {
      return;
    }

    this.enabled.set(true);
    this.document.documentElement.setAttribute('data-custom-cursor', '');
    this.document.addEventListener('pointermove', this.onMove, { passive: true });
    // this.document.addEventListener('pointerover', this.onOver, { passive: true });
    this.document.addEventListener('pointerout', this.onOut, { passive: true });
  }

  ngOnDestroy(): void {
    if (!this.enabled()) {
      return;
    }

    this.document.removeEventListener('pointermove', this.onMove);
    // this.document.removeEventListener('pointerover', this.onOver);
    this.document.removeEventListener('pointerout', this.onOut);
    this.document.documentElement.removeAttribute('data-custom-cursor');
  }

  private move(event: PointerEvent): void {
    this.seen.set(true);
    const transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;

    const dot = this.dotRef()?.nativeElement;
    const ring = this.ringRef()?.nativeElement;

    if (dot) {
      dot.style.transform = transform;
    }
    if (ring) {
      ring.style.transform = transform;
    }
  }

  private hover(event: Event, entering: boolean): void {
    const target = event.target as Element | null;
    if (target?.closest?.(INTERACTIVE)) {
      this.over.set(entering);
    }
  }

  private eligible(): boolean {
    const view = this.document.defaultView;
    const fine = view?.matchMedia?.('(pointer: fine)').matches ?? false;
    const reduced = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    return fine && !reduced;
  }
}
