import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'button[data-case]',
  host: { 'aria-haspopup': 'dialog', '(click)': 'open()' }
})
export class CaseButton {
  private button = inject(ElementRef<HTMLButtonElement>).nativeElement;

  open() {
    const dialog = document.getElementById(this.button.dataset['case']!) as HTMLDialogElement;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}

@Directive({selector: 'dialog', host: { '(click)': 'backdrop($event)' }})
export class DialogBackdrop {
  backdrop(event: MouseEvent) {
    if (event.target !== event.currentTarget) return;
    const dialog = event.target as HTMLDialogElement;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  }
}
