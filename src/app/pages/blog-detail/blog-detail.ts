import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { SeoService } from '../../core/seo/seo.service';
import { RouterLink } from '@angular/router';
import { POSTS } from '../../data/posts.generated';
import { NotFound } from '../not-found/not-found';

@Component({
  selector: 'app-blog-detail',
  imports: [RouterLink, DatePipe, NotFound],
  templateUrl: './blog-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogDetail {
  /** Bound from the route parameter by withComponentInputBinding(). */
  readonly slug = input('');

  protected readonly post = computed(() => POSTS.find((post) => post.slug === this.slug()));

  constructor() {
    const seo = inject(SeoService);

    effect(() => {
      const current = this.post();
      if (current) {
        seo.apply({
          title: current.title,
          description: current.excerpt,
          path: `/blog/${current.slug}`,
          type: 'article',
        });
      }
    });
  }
}
