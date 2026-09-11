import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { POSTS } from '../../data/posts.generated';
import { BlogPost } from '../../models/content';
import { Reveal } from '../../core/motion/reveal.directive';
import { PostCard } from '../../ui/post-card/post-card';

const MAX_ON_HOME = 3;

@Component({
  selector: 'app-journal',
  imports: [PostCard, RouterLink, Reveal],
  templateUrl: './journal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Journal {
  readonly posts = input<readonly BlogPost[]>(POSTS);

  protected readonly recent = computed(() =>
    [...this.posts()]
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, MAX_ON_HOME),
  );
}
