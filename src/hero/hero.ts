import { Component } from '@angular/core';

@Component({
  selector: 'section[appHero]',
  templateUrl: './hero.html',
  preserveWhitespaces: true,
})
export class PortfolioHero {
  awake = false;

  catKey(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.awake = !this.awake;
    }
  }
}
