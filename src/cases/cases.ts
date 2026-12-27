import { Component } from '@angular/core';
import { DialogBackdrop } from '../shared/dialogs';

@Component({
  selector: 'div[appCases]',
  imports: [DialogBackdrop],
  templateUrl: './cases.html',
  preserveWhitespaces: true,
})
export class PortfolioCases {}
