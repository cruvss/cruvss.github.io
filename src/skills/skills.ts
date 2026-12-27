import { Component, viewChildren, ElementRef } from '@angular/core';
import { CaseButton } from '../shared/dialogs';

@Component({
  selector: 'section[appSkills]',
  imports: [CaseButton],
  templateUrl: './skills.html',
  preserveWhitespaces: true,
  host: { '[class.interactive]': '!listView' }
})
export class PortfolioSkills {
  readonly keys = viewChildren<ElementRef<HTMLButtonElement>>('key');
  selected = 0;
  listView = false;

  navigate(event: KeyboardEvent, index: number) {
    const keys = this.keys();
    const positions: Record<string, number> = {
      ArrowLeft: index - 1, ArrowRight: index + 1,
      ArrowUp: index - 3, ArrowDown: index + 3,
      Home: 0, End: keys.length - 1,
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    this.selected = (positions[event.key] + keys.length) % keys.length;
    keys[this.selected].nativeElement.focus();
  }
}
