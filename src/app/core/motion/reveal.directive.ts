import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';

/**
 * Fades and lifts an element the first time it scrolls into view, staggering its
 * direct children. Deliberately conservative:
 *
 * - It never hides content that is already on screen, so hydration cannot make
 *   prerendered text disappear and reappear.
 * - It adds no attribute at all when the visitor asks for reduced motion, and
 *   creates no observer.
 * - It disconnects after firing once, so scrolling back up never reverses it.
 */
@Directive({
  selector: '[appReveal]',
})
export class Reveal implements OnInit, OnDestroy {
  /** Delay between each direct child, in milliseconds. */
  readonly stagger = input(60, { alias: 'appRevealStagger' });

  private readonly host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    if (!this.isBrowser || this.prefersReducedMotion() || !this.canObserve()) {
      return;
    }

    if (this.isOnScreen()) {
      return;
    }

    this.host.setAttribute('data-reveal', '');
    this.applyStagger();

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.reveal();
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );
    this.observer.observe(this.host);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private reveal(): void {
    this.host.classList.add('is-revealed');
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private applyStagger(): void {
    const step = this.stagger();
    Array.from(this.host.children).forEach((child, index) => {
      (child as HTMLElement).style.setProperty('--reveal-delay', `${index * step}ms`);
    });
  }

  private isOnScreen(): boolean {
    const viewportHeight = this.document.defaultView?.innerHeight ?? 0;
    return this.host.getBoundingClientRect().top < viewportHeight;
  }

  private prefersReducedMotion(): boolean {
    return (
      this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    );
  }

  private canObserve(): boolean {
    return typeof IntersectionObserver !== 'undefined';
  }
}
