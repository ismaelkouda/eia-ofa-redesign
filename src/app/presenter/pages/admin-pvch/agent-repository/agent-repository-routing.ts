import { Routes } from '@angular/router';
import { AgentsComponent } from './agents/agents.component';
import { AddAgentComponent } from './agents/add-agent/add-agent.component';
import { AgentEntityComponent } from './agent-entity/agent-entity.component';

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
          title: 'Lien Agents–Entités - HrValue centralise les liens entre agents et entités',
          breadcrumb: 'Lien Agents–Entités',
        },
      },
      {
        path: 'add',
        component: AgentEntityComponent,
        data: {
          title: 'Ajouter un Lien Agent-Entité - HrValue',
          breadcrumb: 'Ajouter un Lien',
        },
      },
      {
        path: 'edit/:id',
        component: AgentEntityComponent,
        data: {
          title: 'Modifier un Lien Agent-Entité - HrValue',
          breadcrumb: 'Modifier un Lien',
        },
      },
      {
        path: 'view/:id',
        component: AgentEntityComponent,
        data: {
          title: 'Visualiser un Lien Agent-Entité - HrValue',
          breadcrumb: 'Visualiser un Lien',
        },
      },

    ],
  },
];
