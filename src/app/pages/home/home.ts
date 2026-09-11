import { ChangeDetectionStrategy, Component } from '@angular/core';
import { About } from '../../sections/about/about';
import { Hero } from '../../sections/hero/hero';

@Component({
  selector: 'app-home',
  imports: [Hero, About],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
