import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-mobile-not-supported',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mobile-container">
      <div class="mobile-content">
        <p class="main-text">Ce lien ne fonctionne ni sur téléphone, ni sur tablette.</p>

        <svg class="laptop-icon" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="12" width="48" height="36" rx="2" ry="2" fill="#ccc" />
          <rect x="0" y="50" width="64" height="6" rx="2" ry="2" fill="#999" />
          <rect x="24" y="52" width="16" height="2" rx="1" ry="1" fill="#666" />
        </svg>

        <p class="sub-text">
          Veuillez ouvrir le lien de confirmation sur un 
          <strong>ordinateur portable ou de bureau</strong> 
          pour terminer la configuration.
        </p>
      </div>
    </div>
  `,
  styles: [`
    .mobile-container {
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding: 20px;
      background-color: white;
    }

    .mobile-content {
      max-width: 400px;
    }

    .main-text {
      font-size: 20px;
      font-weight: 500;
      margin-bottom: 30px;
    }

    .laptop-icon {
      width: 100px;
      height: auto;
      margin-bottom: 30px;
    }

    .sub-text {
      font-size: 16px;
      color: #333;
    }
  `]
})
export class MobileNotSupportedComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit() {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (!isMobile) {
      this.router.navigate(['/']); // rediriger ailleurs si ce n’est pas mobile
    }
  }
}
