import { Routes } from '@angular/router';
import { UsersComponent } from './users/ui/users.component';
import { UserNewComponent } from './users/features/user-new/user-new.component';
import { UserDetailsComponent } from './users/features/user-details/user-details.component';
import { UserEditComponent } from './users/features/user-edit/user-edit.component';
import { ProfilesAuthorizationsComponent } from './profiles-authorizations/profiles-authorizations.component';
import { UserProfileNewComponent } from './profiles-authorizations/features/user-profile-new/user-profile-new.component';
import { UserProfileDetailsComponent } from './profiles-authorizations/features/user-profile-details/user-profile-details.component';
import { UserProfileEditComponent } from './profiles-authorizations/features/user-profile-edit/user-profile-edit.component';
import { UserListComponent } from './profiles-authorizations/features/user-list/user-list.component';
import { UserProfileAssignmentComponent } from './profiles-authorizations/features/user-profile-assignment/user-profile-assignment.component';
import { AccessLogComponent } from './access-log/ui/access-log.component';

export const pages: Routes = [
  {
    path: '',
    redirectTo: 'users',
    pathMatch: 'full',
  },
  {
    path: 'users',
    children: [
      {
        path: '',
        component: UsersComponent,
        data: {
          title: 'Utilisateurs - HrValue centralise la gestion des Utilisateurs et des profiles',
          breadcrumb: 'Utilisateurs',
        },
      },
      {
        path: 'add',
        component: UserNewComponent,
        data: {
          title: 'Ajouter un Agent - HrValue',
          breadcrumb: 'Ajouter un Agent',
        },
      },
      {
        path: ':id/details',
        component: UserDetailsComponent,
        data: {
          title: "Liste des utilisateurs - Planop est une application dédiée à la planification efficace des opérateurs",
          breadcrumb: "Utilisateurs",
        }
      },
      {
        path: ':id/edit',
        component: UserEditComponent,
        data: {
          title: "Liste des utilisateurs - Planop est une application dédiée à la planification efficace des opérateurs",
          breadcrumb: "Utilisateurs",
        }
      },
    ]
  }


  ,
  {
    path: 'profiles-authorizations',
    children: [
      {
        path: '',
        component: ProfilesAuthorizationsComponent,
            data: {
              title: 'Profils et Habilitations - HrValue centralise la gestion des profiles des utilisateurs',
              breadcrumb: "Profils et Habilitations",
            }
      },
      {
        path: 'add',
        component: UserProfileNewComponent,
        data: {
          title: 'Ajouter un profile et habilitations - HrValue centralise la gestion des profiles des utilisateurs',
          breadcrumb: 'Ajouter un profile et habilitations',
        },
      },
      {
        path: ':id/details',
        component: UserProfileDetailsComponent,
        data: {
          title: "details du profile et des habilitations - HrValue centralise la gestion des profiles des utilisateurs",
          breadcrumb: "Details du profile et des habilitations",
        }
      },
      {
        path: ':id/edit',
        component: UserProfileEditComponent,
        data: {
          title: 'Editer un profile et habilitations - HrValue centralise la gestion des profiles des utilisateurs',
          breadcrumb: 'Editer un profile et habilitations',
        },
      },
      {
        path: ':id/:name/assignment',
        component: UserProfileAssignmentComponent,
        data: {
          title: 'Assigner un profile a un utilisateur - HrValue centralise la gestion des profiles des utilisateurs',
          breadcrumb: 'Assigner un profile a un utilisateur',
        },
      },
      {
        path: ':id/:name/agents',
        component: UserListComponent,
        data: {
          title: 'Assigner un profile a un agent - HrValue centralise la gestion des profiles des utilisateurs',
          breadcrumb: 'Assigner un profile a un agent',
        },
      },
    ]
  },
  {
    path: '',
    children: [
      {
            path: 'access-logs',
            component: AccessLogComponent,
            data: {
              title: "Journal d'accès - HrValue centralise la gestion du journal d'accès",
              breadcrumb: "Journal des accès",
            }
      },
    ]
  }


];
