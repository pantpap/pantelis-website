import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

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

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly sections = NAV_SECTIONS;
  protected readonly menuOpen = signal(false);
}
