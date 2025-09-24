import { Routes } from '@angular/router';
import { AgentsComponent } from './agents/agents.component';
import { AddAgentComponent } from './agents/add-agent/add-agent.component';
import { AgentEntityComponent } from './agent-entity/agent-entity.component';
// import { AffectAgentEntityComponent } from './agent-entity/affect-agent-entity';
import { AgentEntityDetailsComponent } from './agent-entity/agent-entity-details/agent-entity-details.component';
import { AssignmentAgentsComponent } from './agent-entity/assignment-agents/assignment-agents.component';
import { AgentEntityDisplayAgentComponent } from './agent-entity/supervision-profile-display-agent/agent-entity-display-agent.component';

export const pages: Routes = [
  {
    path: '',
    redirectTo: 'agents',
    pathMatch: 'full',
  },
  {
    path: 'agents',
    children: [
      {
        path: '',
        component: AgentsComponent,
        data: {
          title: 'Agents - HrValue centralise la gestion des agents et du capital humain',
          breadcrumb: 'Agents',
        },
      },
      {
        path: 'add',
        component: AddAgentComponent,
        data: {
          title: 'Ajouter un Agent - HrValue',
          breadcrumb: 'Ajouter un Agent',
        },
      },
      {
        path: 'edit/:id',
        component: AddAgentComponent,
        data: {
          title: 'Modifier un Agent - HrValue',
          breadcrumb: 'Modifier un Agent',
        },
      },
      {
        path: 'view/:id',
        component: AddAgentComponent,
        data: {
          title: 'Visualiser un Agent - HrValue',
          breadcrumb: 'Visualiser un Agent',
        },
      },
    ],
  },
  {
    path: 'agents-entities',
    children: [
      {
        path: '',
        component: AgentEntityComponent,
        data: {
          title: 'Lien Agents-Entités - HrValue centralise les liens entre agents et entités',
          breadcrumb: 'Lien Agents-Entités',
        },
      },
      {
        path: ':id/details',
        component: AgentEntityDetailsComponent,
        data: {
          title: "Profils de Supervision",
          breadcrumb: "Details du profil de Supervision"
        }
      },
      // {
      //   path: ':id/edit',
      //   component: AgentEntityEditComponent,
      //   data: {
      //     title: "Profils de Supervision",
      //     breadcrumb: "Modifier profil de Supervision"
      //   }
      // },
      {
        path: ':id/:nomProfil/agents',
        component: AgentEntityDisplayAgentComponent,
        data: {
          title: "Profils de Supervision",
          breadcrumb: "Liste des agents profil de Supervision"
        }
      },
      {
        path: ':id/:nomProfil/agents/assignment',
        component: AssignmentAgentsComponent,
        data: {
          title: "Profils de Supervision",
          breadcrumb: "Affecter des agents au profil de Supervision"
        }
      },

    ],
  },
];
