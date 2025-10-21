import { Routes } from '@angular/router';
import { CreatePositionComponent } from './create/create-position.component';
import { SkillsAssignmentComponent } from './skills-assignment/skills-assignment.component';
import { EntityAssignmentComponent } from './entity-assignment/entity-assignment.component';
import { ReaffectPostToCompetenceComponent } from './skills-assignment/reaffect-post-to-competence/reaffect-post-to-competence.component';

export const pages: Routes = [
  { path: 'create', component: CreatePositionComponent },
  {
    path: 'skills-assignment',
    children: [
      {
        path: '',
        component: SkillsAssignmentComponent
      },
      {
        path: ':code/:nom/posts',
        component: ReaffectPostToCompetenceComponent,
        data: {
          title: "Postes & Compétences",
          breadcrumb: "Reaffecter un poste"
        }
      }
    ]
  },
  { path: 'entity-assignment', component: EntityAssignmentComponent },
  { path: '', redirectTo: 'create', pathMatch: 'full' }
];
