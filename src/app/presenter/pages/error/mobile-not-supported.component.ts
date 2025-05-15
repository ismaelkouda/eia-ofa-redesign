import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mobile-not-supported',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mobile-container">
      <div class="mobile-content">
        <img src="assets/images/logo/logo.png" width="250" alt="Logo" />

        <p class="main-text">
          Cette application n’est pas accessible depuis un téléphone ou une tablette.
        </p>

        <svg class="laptop-icon" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="12" width="48" height="36" rx="2" ry="2" fill="#ccc" />
          <rect x="0" y="50" width="64" height="6" rx="2" ry="2" fill="#999" />
          <rect x="24" y="52" width="16" height="2" rx="1" ry="1" fill="#666" />
        </svg>

        <p class="sub-text">
          Veuillez accéder à la plateforme depuis un
          <strong>ordinateur portable ou de bureau</strong>
          pour profiter de toutes les fonctionnalités.
        </p>
      </div>
    </div>
  `,
  styles: [
    `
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
        max-width: 700px;
      }

      .main-text {
        font-size: 25px;
        font-weight: 800;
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
    `,
  ],
})
export class MobileNotSupportedComponent {
  constructor() {}
}
