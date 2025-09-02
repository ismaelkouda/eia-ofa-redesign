import { Routes } from '@angular/router';
import { CreateSkillComponent } from './create/create-skill.component';

export const pages: Routes = [
  { path: 'create', component: CreateSkillComponent },
  { path: '', redirectTo: 'create', pathMatch: 'full' }
];
