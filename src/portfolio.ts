import { Component } from '@angular/core';
import { PortfolioHeader } from './header/header';
import { PortfolioHero } from './hero/hero';
import { PortfolioAbout } from './about/about';
import { PortfolioProjects } from './projects/projects';
import { PortfolioResearch } from './research/research';
import { PortfolioExperience } from './experience/experience';
import { PortfolioExperiments } from './experiments/experiments';
import { PortfolioSkills } from './skills/skills';
import { PortfolioContact } from './contact/contact';
import { PortfolioCases } from './cases/cases';

@Component({
  selector: 'body',
  templateUrl: './portfolio.html',
  imports: [
    PortfolioHeader,
    PortfolioHero,
    PortfolioAbout,
    PortfolioProjects,
    PortfolioResearch,
    PortfolioExperience,
    PortfolioExperiments,
    PortfolioSkills,
    PortfolioContact,
    PortfolioCases
  ]
})
export class Portfolio {}
