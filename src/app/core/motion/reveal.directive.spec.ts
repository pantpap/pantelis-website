import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Reveal } from './reveal.directive';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  disconnected = false;
  private target: Element | null = null;

  constructor(private readonly callback: IntersectionObserverCallback) {
    MockIntersectionObserver.instances.push(this);
  }

  observe(element: Element): void {
    this.target = element;
  }

  unobserve(): void {}

  disconnect(): void {
    this.disconnected = true;
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  fire(): void {
    this.callback(
      [{ isIntersecting: true, target: this.target } as unknown as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

@Component({
  imports: [Reveal],
  template: `
    <div appReveal [appRevealStagger]="stagger()">
      <p>one</p>
      <p>two</p>
      <p>three</p>
    </div>
  `,
})
class Host {
  readonly stagger = signal(60);
}

describe('Reveal directive', () => {
  function prefersReducedMotion(reduced: boolean): void {
    window.matchMedia = ((query: string) =>
      ({
        matches: reduced && query.includes('reduced-motion'),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
  }

  function belowTheFold(): void {
    Element.prototype.getBoundingClientRect = function (): DOMRect {
      return { top: 5000, bottom: 5400, left: 0, right: 0, width: 0, height: 400 } as DOMRect;
    };
  }

  beforeEach(() => {
    MockIntersectionObserver.instances = [];
    (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver =
      MockIntersectionObserver;
    prefersReducedMotion(false);
    belowTheFold();
    TestBed.resetTestingModule();
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('div') as HTMLElement;
  }

  it('holds below-the-fold content back until it intersects', () => {
    const el = render();
    expect(el.hasAttribute('data-reveal')).toBe(true);
    expect(el.classList.contains('is-revealed')).toBe(false);

    MockIntersectionObserver.instances[0].fire();
    expect(el.classList.contains('is-revealed')).toBe(true);
  });

  it('stops observing once it has revealed, so it never reverses', () => {
    render();
    const observer = MockIntersectionObserver.instances[0];

    observer.fire();

    expect(observer.disconnected).toBe(true);
  });

  it('staggers direct children by 60ms by default', () => {
    const children = Array.from(render().children) as HTMLElement[];
    const delays = children.map((child) => child.style.getPropertyValue('--reveal-delay'));

    expect(delays).toEqual(['0ms', '60ms', '120ms']);
  });

  it('accepts a custom stagger', () => {
    TestBed.createComponent(Host);
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.stagger.set(100);
    fixture.detectChanges();

    const children = Array.from(
      ((fixture.nativeElement as HTMLElement).querySelector('div') as HTMLElement).children,
    ) as HTMLElement[];

    expect(children.map((child) => child.style.getPropertyValue('--reveal-delay'))).toEqual([
      '0ms',
      '100ms',
      '200ms',
    ]);
  });

  it('renders the final state and creates no observer under reduced motion', () => {
    prefersReducedMotion(true);

    const el = render();

    expect(MockIntersectionObserver.instances.length).toBe(0);
    expect(el.hasAttribute('data-reveal')).toBe(false);
  });

  it('reveals content that is already on screen without hiding it first', () => {
    Element.prototype.getBoundingClientRect = function (): DOMRect {
      return { top: 10, bottom: 300, left: 0, right: 0, width: 0, height: 290 } as DOMRect;
    };

    const el = render();

    expect(MockIntersectionObserver.instances.length).toBe(0);
    expect(el.hasAttribute('data-reveal')).toBe(false);
  });
});
