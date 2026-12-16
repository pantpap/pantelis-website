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
  private readonly onOver = (event: Event) => this.hover(event);

  ngOnInit(): void {
    if (!this.isBrowser || !this.eligible()) {
      return;
    }

    this.enabled.set(true);
    this.document.documentElement.setAttribute('data-custom-cursor', '');
    this.document.addEventListener('pointermove', this.onMove, { passive: true });
    this.document.addEventListener('pointerover', this.onOver, { passive: true });
  }

  ngOnDestroy(): void {
    if (!this.enabled()) {
      return;
    }

    this.document.removeEventListener('pointermove', this.onMove);
    this.document.removeEventListener('pointerover', this.onOver);
    this.document.documentElement.removeAttribute('data-custom-cursor');
  }

  private move(event: PointerEvent): void {
    this.seen.set(true);
    // `translate`, not `transform`: the ring's `scale` would multiply a transform offset.
    const position = `${event.clientX}px ${event.clientY}px`;

    const dot = this.dotRef()?.nativeElement;
    const ring = this.ringRef()?.nativeElement;

    if (dot) {
      dot.style.translate = position;
    }
    if (ring) {
      ring.style.translate = position;
    }
  }

  /** Decided on every entry, so a link removed under the pointer cannot leave the ring grown. */
  private hover(event: Event): void {
    const target = event.target as Element | null;
    this.over.set(!!target?.closest?.(INTERACTIVE));
  }

  private eligible(): boolean {
    const view = this.document.defaultView;
    const fine = view?.matchMedia?.('(pointer: fine)').matches ?? false;
    const reduced = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    return fine && !reduced;
  }
}
