import { Routes } from '@angular/router';
import { UsersComponent } from './users/ui/users.component';
import { ProfilesAuthorizationsComponent } from './profiles-authorizations/profiles-authorizations.component';
import { AccessLogComponent } from './access-log/ui/access-log.component';
import { UserNewComponent } from './users/features/user-new/user-new.component';
import { UserProfileNewComponent } from './profiles-authorizations/features/user-profile-new/user-profile-new.component';
import { UserProfileDetailsComponent } from './profiles-authorizations/features/user-profile-details/user-profile-details.component';
import { UserProfileEditComponent } from './profiles-authorizations/features/user-profile-edit/user-profile-edit.component';
import { UserProfileAssignmentComponent } from './profiles-authorizations/features/user-profile-assignment/user-profile-assignment.component';
import { UserListComponent } from './profiles-authorizations/features/user-list/user-list.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'users',
            component: UsersComponent,
            data: {
              title: "Liste des utilisateurs - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Utilisateurs",
              reuseComponent: true,
            }
          },
          {
            path: 'users/add',
            component: UserNewComponent,
            data: {
              title: "Ajouter un nouvel utilisateur - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Utilisateurs",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations',
            component: ProfilesAuthorizationsComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations/new',
            component: UserProfileNewComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations/:id/details',
            component: UserProfileDetailsComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations/:id/edit',
            component: UserProfileEditComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations/:id/:name/assignment',
            component: UserProfileAssignmentComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'profiles-authorizations/:id/:name/agents',
            component: UserListComponent,
            data: {
              title: "Liste des profils et habilitations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Profils et Habilitations",
              reuseComponent: true,
            }
          },
          {
            path: 'access-logs',
            component: AccessLogComponent,
            data: {
              title: "Journal des accès - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
              breadcrumb: "Journal des accès",
              reuseComponent: true,
            }
          }
        ]
      }
]
