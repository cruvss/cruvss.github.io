import { Component, afterNextRender, inject, DestroyRef, ElementRef } from '@angular/core';
import { CaseButton, DialogBackdrop } from '../shared/dialogs';
import { setupJourney } from './journey.js';

@Component({
  selector: 'section[appExperience]',
  imports: [CaseButton, DialogBackdrop],
  templateUrl: './experience.html',
  preserveWhitespaces: true,
})
export class PortfolioExperience {
  constructor() {
    const destroy = inject(DestroyRef);
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    afterNextRender(() => destroy.onDestroy(setupJourney(host)));
  }
}
