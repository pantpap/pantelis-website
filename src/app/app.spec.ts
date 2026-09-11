import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function render(): HTMLElement {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('creates the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders a router outlet for routed page content', () => {
    expect(render().querySelector('router-outlet')).toBeTruthy();
  });

  it('does not render the Angular starter scaffold', () => {
    const el = render();
    expect(el.textContent).not.toContain('Congratulations');
    expect(el.querySelector('.angular-logo')).toBeNull();
    expect(el.querySelector('.pill-group')).toBeNull();
  });
});
