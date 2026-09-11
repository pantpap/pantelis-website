import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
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
}
