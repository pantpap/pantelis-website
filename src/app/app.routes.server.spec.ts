import { RenderMode } from '@angular/ssr';
import { serverRoutes } from './app.routes.server';

describe('server routes', () => {
  it('prerenders every route at build time', () => {
    expect(serverRoutes.length).toBeGreaterThan(0);
    for (const route of serverRoutes) {
      expect(route.renderMode, `route ${route.path} should be prerendered`).toBe(
        RenderMode.Prerender,
      );
    }
  });

  it('covers every path with a catch-all', () => {
    expect(serverRoutes.some((route) => route.path === '**')).toBe(true);
  });
});
