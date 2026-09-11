import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SeoService } from '../../core/seo/seo.service';
import { RouterLink } from '@angular/router';
import { POSTS } from '../../data/posts.generated';
import { PostCard } from '../../ui/post-card/post-card';

@Component({
  selector: 'app-blog-list',
  imports: [PostCard, RouterLink],
  templateUrl: './blog-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogList {
  protected readonly posts = computed(() =>
    [...POSTS].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)),
  );

  constructor() {
    inject(SeoService).apply({
      title: 'Journal',
      description:
        'Short pieces about Angular, the parts of a codebase that age badly, and what I would do differently next time.',
      path: '/blog',
    });
  }
}
