import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROJECTS } from '../../data/projects';
import { NotFound } from '../not-found/not-found';

@Component({
  selector: 'app-work-detail',
  imports: [RouterLink, NotFound],
  templateUrl: './work-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkDetail {
  /** Bound from the route parameter by withComponentInputBinding(). */
  readonly slug = input('');

  protected readonly project = computed(() =>
    PROJECTS.find((project) => project.slug === this.slug()),
  );
}
