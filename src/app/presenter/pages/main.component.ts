import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="main-layout">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [``]
})
export class MainComponent {}
