import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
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
}
