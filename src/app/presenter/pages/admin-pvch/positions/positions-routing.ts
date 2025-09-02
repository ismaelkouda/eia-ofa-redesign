import { Routes } from '@angular/router';
import { CreatePositionComponent } from './create/create-position.component';
import { SkillsAssignmentComponent } from './skills-assignment/skills-assignment.component';
import { EntityAssignmentComponent } from './entity-assignment/entity-assignment.component';

export const pages: Routes = [
  { path: 'create', component: CreatePositionComponent },
  { path: 'skills-assignment', component: SkillsAssignmentComponent },
  { path: 'entity-assignment', component: EntityAssignmentComponent },
  { path: '', redirectTo: 'create', pathMatch: 'full' }
];
