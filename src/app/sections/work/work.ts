import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { PROJECTS } from '../../data/projects';
import { ProjectCategory } from '../../models/content';
import { Reveal } from '../../core/motion/reveal.directive';
import { ProjectCard } from '../../ui/project-card/project-card';

type Filter = ProjectCategory | 'all';

@Component({
  selector: 'app-work',
  imports: [ProjectCard, Reveal],
  templateUrl: './work.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Work {
  protected readonly filters: readonly Filter[] = [
    'all',
    ...new Set(PROJECTS.map((project) => project.category)),
  ];

  protected readonly active = signal<Filter>('all');

  protected readonly visible = computed(() => {
    const filter = this.active();
    return filter === 'all' ? PROJECTS : PROJECTS.filter((project) => project.category === filter);
  });

  protected select(filter: Filter): void {
    this.active.set(filter);
  }
}
