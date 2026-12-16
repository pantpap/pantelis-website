import { TestBed } from '@angular/core/testing';
import { Cursor } from './cursor';

describe('Cursor', () => {
  function environment(options: { fine: boolean; reduced: boolean }): void {
    window.matchMedia = ((query: string) =>
      ({
        matches: query.includes('pointer: fine')
          ? options.fine
          : query.includes('reduced-motion')
            ? options.reduced
            : false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }) as unknown as MediaQueryList) as typeof window.matchMedia;
  }

  let added: string[];
  let removed: string[];

  beforeEach(() => {
    added = [];
    removed = [];
    const realAdd = document.addEventListener.bind(document);
    const realRemove = document.removeEventListener.bind(document);
    document.addEventListener = ((type: string, ...rest: unknown[]) => {
      added.push(type);
      return realAdd(type, ...(rest as [EventListenerOrEventListenerObject]));
    }) as typeof document.addEventListener;
    document.removeEventListener = ((type: string, ...rest: unknown[]) => {
      removed.push(type);
      return realRemove(type, ...(rest as [EventListenerOrEventListenerObject]));
    }) as typeof document.removeEventListener;

    document.documentElement.removeAttribute('data-custom-cursor');
    TestBed.resetTestingModule();
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(Cursor);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('draws nothing and listens to nothing on a touch device', () => {
    environment({ fine: false, reduced: false });

    const el = render();

    expect(el.querySelector('[data-cursor-dot]')).toBeNull();
    expect(added).not.toContain('pointermove');
    expect(document.documentElement.hasAttribute('data-custom-cursor')).toBe(false);
  });

  it('stays away when the visitor asks for reduced motion', () => {
    environment({ fine: true, reduced: true });

    expect(render().querySelector('[data-cursor-dot]')).toBeNull();
    expect(added).not.toContain('pointermove');
  });

  it('draws a dot and a ring on a fine pointer', () => {
    environment({ fine: true, reduced: false });

    const el = render();

    expect(el.querySelector('[data-cursor-dot]')).toBeTruthy();
    expect(el.querySelector('[data-cursor-ring]')).toBeTruthy();
    expect(added).toContain('pointermove');
    expect(document.documentElement.getAttribute('data-custom-cursor')).toBe('');
  });

  it('follows the pointer with translate, never with layout', () => {
    environment({ fine: true, reduced: false });
    const el = render();

    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 120, clientY: 80 }));

    const dot = el.querySelector('[data-cursor-dot]') as HTMLElement;
    expect(dot.style.translate).toContain('120');
    expect(dot.style.translate).toContain('80');
    expect(dot.style.left).toBe('');
    expect(dot.style.top).toBe('');
  });

  it('lets go of its listeners and its cursor override when destroyed', () => {
    environment({ fine: true, reduced: false });
    const fixture = TestBed.createComponent(Cursor);
    fixture.detectChanges();

    fixture.destroy();

    expect(removed).toContain('pointermove');
    expect(removed).toContain('pointerover');
    expect(document.documentElement.hasAttribute('data-custom-cursor')).toBe(false);
  });

  it('stays invisible until the pointer has actually moved', () => {
    environment({ fine: true, reduced: false });
    const el = render();
    const layer = el.querySelector('[data-cursor-dot]')?.parentElement as HTMLElement;

    expect(layer.classList.contains('opacity-0')).toBe(true);

    document.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 50 }));
    TestBed.tick();

    expect(layer.classList.contains('opacity-0')).toBe(false);
  });

  describe('over something clickable', () => {
    let host: HTMLElement;

    beforeEach(() => {
      host = document.createElement('div');
      host.innerHTML = '<a href="#x"><span>link</span></a><button>go</button><p>text</p>';
      document.body.appendChild(host);
    });

    afterEach(() => host.remove());

    function enter(selector: string): void {
      host.querySelector(selector)!.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }));
      TestBed.tick();
    }

    it.each(['a', 'a span', 'button'])('grows the ring and keeps the dot over "%s"', (selector) => {
      environment({ fine: true, reduced: false });
      const el = render();
      const ring = el.querySelector('[data-cursor-ring]') as HTMLElement;
      const dot = el.querySelector('[data-cursor-dot]') as HTMLElement;

      expect(ring.classList.contains('scale-150')).toBe(false);
      enter(selector);

      expect(ring.classList.contains('scale-150')).toBe(true);
      expect(dot.classList.contains('scale-0')).toBe(false);
    });

    it('shrinks back on plain content, even when the link vanished without a pointerout', () => {
      environment({ fine: true, reduced: false });
      const ring = render().querySelector('[data-cursor-ring]') as HTMLElement;

      enter('a');
      host.querySelector('a')!.remove();
      enter('p');

      expect(ring.classList.contains('scale-150')).toBe(false);
    });
  });
});
