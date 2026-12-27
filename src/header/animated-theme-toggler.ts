import { Directive, ElementRef, inject, input, signal } from '@angular/core';

// Angular adaptation of https://magicui.design/docs/components/animated-theme-toggler
@Directive({
  selector: 'button[appAnimatedThemeToggler]',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-pressed]': 'dark()',
  },
})
export class AnimatedThemeToggler {
  readonly duration = input(580);
  private readonly button = inject(ElementRef<HTMLButtonElement>).nativeElement;
  private readonly root = document.documentElement;
  readonly dark = signal(this.root.dataset['theme'] === 'dark');

  async toggle() {
    const root = this.root;
    if (root.hasAttribute('data-theme-transition')) return;

    const next = this.dark() ? 'light' : 'dark';
    const apply = () => {
      root.dataset['theme'] = next;
      this.dark.set(next === 'dark');
      try {
        localStorage.setItem('theme', next);
      } catch {
        // The theme still works when browser storage is unavailable.
      }
    };

    if (!document.startViewTransition || this.duration() <= 0 ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
      return;
    }

    const bounds = this.button.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    // Set the initial clip before capture so the new theme can't flash full-screen.
    root.setAttribute('data-theme-transition', '');
    root.style.setProperty('--theme-origin', `${x}px ${y}px`);
    root.style.setProperty('--theme-radius', `${radius}px`);
    root.style.setProperty('--theme-duration', `${this.duration()}ms`);
    try {
      const transition = document.startViewTransition(apply);
      await transition.ready.catch(() => {}); // The browser may skip the animation.
      await transition.finished;
    } catch {
      if (root.dataset['theme'] !== next) apply();
    } finally {
      root.removeAttribute('data-theme-transition');
      root.style.removeProperty('--theme-origin');
      root.style.removeProperty('--theme-radius');
      root.style.removeProperty('--theme-duration');
    }
  }
}
