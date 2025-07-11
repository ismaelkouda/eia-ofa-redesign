import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { LoaderComponent } from './shared/component/loader/loader.component';
import { TapToTopComponent } from './shared/component/tap-to-top/tap-to-top.component';
import { TranslateService } from '@ngx-translate/core';
import { NgxLoadingBar } from '@ngx-loading-bar/core';
import { DynamicMenuService } from '@shared/services/dynamic-menu.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, LoaderComponent, TapToTopComponent, NgxLoadingBar],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  constructor(
    private translate: TranslateService,
    private router: Router,
    private dynamicMenuService: DynamicMenuService
  ) {
    this.translate.setDefaultLang('fr');
    this.translate.use('fr');
  }

  ngOnInit(): void {
    this.dynamicMenuService.restoreMenuFromStorage();
    const checkScreen = () => {
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      const isSmallViewport = window.innerWidth <= 1200;
      const isAlreadyRedirected = this.router.url.includes('/mobile-not-supported');

      if ((isMobile || isSmallViewport) && !isAlreadyRedirected) {
        this.router.navigate(['/error/mobile-not-supported']);
      }

      if (!isSmallViewport && isAlreadyRedirected) {
        this.router.navigate(['/auth/sign-in']);
      }
    };

    checkScreen();

    window.addEventListener('resize', checkScreen);
  }
}
