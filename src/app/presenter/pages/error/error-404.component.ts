import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-error-404',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="error-container">
      <img src="assets/images/logo/logo.png" width="250" alt="Logo" />

      <h1 class="error-code">404</h1>
      <p class="error-message">Page introuvable</p>

      <p class="error-detail">
        La page que vous cherchez n'existe pas ou a été déplacée.<br />
        Vérifiez l’URL ou retournez à la page d’accueil.
      </p>

      <a routerLink="/" class="back-home">Retour à l’accueil</a>
    </div>
  `,
  styles: [
    `
      .error-container {
        text-align: center;
        padding: 80px 20px;
        margin: auto;
      }

      .error-code {
        font-size: 300px;
        font-weight: 800;
        color: #f1c40f;
      }

      .error-message {
        font-size: 24px;
        font-weight: 400;
        margin: 20px 0 10px;
      }

      .error-detail {
        color: #555;
        margin-bottom: 30px;
      }

      .back-home {
        background-color: #69c979;
        color: white;
        border: none;
        padding: 10px 25px;
        font-size: 16px;
        border-radius: 4px;
        text-decoration: none;
        display: inline-block;
      }
    `,
  ],
})
export class Error404Component implements OnInit {
  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}
  ngOnInit() {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }
}
