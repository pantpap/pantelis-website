import { TestBed } from '@angular/core/testing';
import { provideLocationMocks } from '@angular/common/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';

describe('app routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideLocationMocks()],
    });
  });

  it('renders the home page at the root path', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.querySelector('main')).toBeTruthy();
  });

  it('renders the not found page for an unknown path', async () => {
    const harness = await RouterTestingHarness.create('/definitely-not-a-page');
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('404');
  });

  it('offers a way back home from the not found page', async () => {
    const harness = await RouterTestingHarness.create('/definitely-not-a-page');
    const link = harness.routeNativeElement?.querySelector('a[href="/"]');
    expect(link).toBeTruthy();
  });

  it('exposes the not found page at an explicit path so it can be prerendered', async () => {
    expect(routes.some((route) => route.path === '404')).toBe(true);

    const harness = await RouterTestingHarness.create('/404');
    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('404');
  });

  it('lazy loads every routed component', () => {
    for (const route of routes) {
      expect(route.loadComponent, `route ${route.path} should be lazy`).toBeDefined();
    }
  });
});
