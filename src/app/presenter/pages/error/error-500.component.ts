import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Location } from '@angular/common';

@Component({
  selector: 'app-error-500',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="error-container">
      <img src="assets/images/logo/logo.png" width="250" alt="Logo" />

      <h1 class="error-code">500</h1>
      <p class="error-message">Erreur interne du serveur</p>

      <p class="error-detail">
        Une erreur inattendue s’est produite sur le serveur.<br />
        Veuillez réessayer plus tard ou contacter le support technique.
      </p>

      <a (click)="goBack()" class="back-home cursor-pointer">Retour</a>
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
        margin: 0;
        font-weight: 800;
        color: #ff4c4c;
      }

      .error-message {
        font-size: 24px;
        font-weight: 400;
      }

      .error-detail {
        color: #555;
        margin-bottom: 30px;
      }

      .back-home {
        background-color: #009432;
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
export class Error500Component implements OnInit {
  constructor(
    private title: Title, private location: Location,
    private route: ActivatedRoute,
  ) {}
  ngOnInit() {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  goBack(): void {
    this.location.back();
  }
}
