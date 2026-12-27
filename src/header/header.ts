import { AnimatedThemeToggler } from './animated-theme-toggler';
import { Component, afterNextRender, inject, DestroyRef } from '@angular/core';
import { setupScroll } from './scroll.js';

@Component({
  selector: 'header[appHeader]',
  imports: [AnimatedThemeToggler],
  templateUrl: './header.html',
  preserveWhitespaces: true,
  host: {
    '(document:click)': 'outsideClick($event)',
    '(document:keydown.escape)': 'escapeMenu()',
    '(document:focusin)': 'focusChanged($event)'
  }
})
export class PortfolioHeader {
  menuOpen = false;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(setupScroll()));
  }

  toggleMenu(event: MouseEvent) {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen && !event.detail) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('nav a')?.focus());
    }
  }

  outsideClick(event: MouseEvent) {
    if (!(event.target as Element).closest('#toggle')) this.menuOpen = false;
  }

  focusChanged(event: FocusEvent) {
    if (!(event.target as Element).closest('header')) this.menuOpen = false;
  }

  escapeMenu() {
    if (this.menuOpen) {
      this.menuOpen = false;
      document.getElementById('toggle')?.focus();
    }
  }
}
