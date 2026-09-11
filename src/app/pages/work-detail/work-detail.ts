import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { SeoService } from '../../core/seo/seo.service';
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

  constructor() {
    const seo = inject(SeoService);

    effect(() => {
      const current = this.project();
      if (current) {
        seo.apply({
          title: current.title,
          description: current.summary,
          path: `/work/${current.slug}`,
          type: 'article',
        });
      }
    });
  }
}
