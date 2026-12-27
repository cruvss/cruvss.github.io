import { Component } from '@angular/core';
import { CaseButton } from '../shared/dialogs';

@Component({
  selector: 'section[appProjects]',
  imports: [CaseButton],
  templateUrl: './projects.html',
  preserveWhitespaces: true,
})
export class PortfolioProjects {}
