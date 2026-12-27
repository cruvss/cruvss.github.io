import { Component, afterNextRender, inject, DestroyRef, ElementRef } from '@angular/core';
import { CaseButton } from '../shared/dialogs';
import { setupRack } from './rack.js';

@Component({
  selector: 'section[appExperiments]',
  imports: [CaseButton],
  templateUrl: './experiments.html',
  preserveWhitespaces: true,
})
export class PortfolioExperiments {
  constructor() {
    const destroy = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender(() => destroy.onDestroy(setupRack(host.querySelector('.rack'))));
  }
}
