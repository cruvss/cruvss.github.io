import { Component, signal } from '@angular/core';

@Component({
  selector: 'footer[appContact]',
  templateUrl: './contact.html',
  preserveWhitespaces: true,
})
export class PortfolioContact {
  readonly state = signal('');
  readonly message = signal('');

  private showDelivery(state: string, message: string) {
    this.state.set(state);
    this.message.set(message);
  }

  clearStatus() {
    if (this.state() !== 'sending') this.showDelivery('', '');
  }

  async send(event: Event) {
    event.preventDefault();
    if (this.state() === 'sending') return;
    const form = event.currentTarget as HTMLFormElement;
    const params: Record<string, string> = {};
    for (const [key, value] of new FormData(form)) {
      params[key] = String(value).trim();
      if (!params[key]) {
        this.showDelivery('error', 'Please complete all fields.');
        (form.elements.namedItem(key) as HTMLElement).focus();
        return;
      }
    }
    this.showDelivery('sending', 'Sending…');
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          service_id: 'service_neh65xp',
          template_id: 'template_c0lxdac',
          user_id: 'r0RXEEFRsQv2sJdaN',
          template_params: params,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Delivery failed');
      this.showDelivery('sent', 'Message sent. Thank you!');
      if (Object.keys(params).every(key => (form.elements.namedItem(key) as HTMLInputElement).value.trim() === params[key])) form.reset();
    } catch {
      this.showDelivery('error', 'Couldn’t confirm delivery. Try again or email me.');
    }
  }
}
