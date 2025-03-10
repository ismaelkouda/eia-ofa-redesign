import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { NavmenuService } from 'src/app/shared/services/navmenu.service';

interface selectedlanguage {
  language?: string;
  code?: any;
  type?: string;
  icon?: string;
}

@Component({
  selector: 'app-language',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './language.component.html',
  styleUrl: './language.component.scss'
})
export class LanguageComponent {

  public language: boolean = false;

  public languages: selectedlanguage[] = [
  {
    language: 'Français',
    code: 'fr',
    type: 'FR',
    icon: 'fr'
  },
  {
    language: 'English',
    code: 'en',
    type: 'US',
    icon: 'us'
  }
]

  public selectedLanguage: selectedlanguage = {
    language: 'Français',
    code: 'fr',
    type: 'FR',
    icon: 'fr'
  }
  
  constructor(public navServices: NavmenuService, private translate: TranslateService) { }

  ngOnInit() {}

  changeLanguage(lang: selectedlanguage) {
    this.translate.use(lang.code)
    this.selectedLanguage = lang;
  }
  

}
