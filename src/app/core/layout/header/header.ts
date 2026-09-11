import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../theme/theme.service';

export interface NavSection {
  readonly id: string;
  readonly label: string;
}

export const NAV_SECTIONS: readonly NavSection[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'journal', label: 'Journal' },
  { id: 'contact', label: 'Contact' },
];

const FOCUSABLE = 'a[href], button:not([disabled])';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly document = inject(DOCUMENT);
  private readonly toggleRef = viewChild.required<ElementRef<HTMLButtonElement>>('menuToggle');
  private readonly overlayRef = viewChild<ElementRef<HTMLElement>>('overlay');

  private readonly themeService = inject(ThemeService);

  protected readonly sections = NAV_SECTIONS;
  protected readonly theme = this.themeService.theme;
  protected readonly menuOpen = signal(false);

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected toggleMenu(): void {
    this.menuOpen() ? this.closeMenu() : this.openMenu();
  }

  protected closeMenu(): void {
    if (!this.menuOpen()) {
      return;
    }

    this.menuOpen.set(false);
    this.document.body.style.removeProperty('overflow');
    this.toggleRef().nativeElement.focus();
  }

  /** Keeps Tab and Shift+Tab inside the overlay while it is open. */
  protected trapFocus(event: KeyboardEvent): void {
    if (event.key !== 'Tab') {
      return;
    }

    const items = this.focusableItems();
    if (items.length === 0) {
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    const active = this.document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.closeMenu();
  }

  private openMenu(): void {
    this.menuOpen.set(true);
    this.document.body.style.setProperty('overflow', 'hidden');
    setTimeout(() => this.focusableItems()[0]?.focus());
  }

  private focusableItems(): HTMLElement[] {
    const overlay = this.overlayRef()?.nativeElement;
    return overlay ? Array.from(overlay.querySelectorAll<HTMLElement>(FOCUSABLE)) : [];
  }
}
