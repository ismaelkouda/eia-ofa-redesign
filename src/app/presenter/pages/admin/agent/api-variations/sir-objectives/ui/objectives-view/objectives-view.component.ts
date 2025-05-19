import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectivesGroupComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-groups/objectives-group.component';

@Component({
  selector: 'app-objectives-view',
  standalone: true,
  imports: [CommonModule, ObjectivesGroupComponent],
  templateUrl: './objectives-view.component.html',
})
export class ObjectivesViewComponent {
  sirObjectives = [
    {
      id: 'obj1',
      name: 'Améliorer la qualité des rapports',
      description: 'Objectif SIR pour 2025',
      deadline: '15/05/2025',
      status: 'En cours',
    },
    {
      id: 'obj2',
      name: 'Réduire les délais de traitement',
      description: 'Objectif SIR complémentaire',
      deadline: '01/06/2025',
      status: 'Terminé',
    },
  ];

  structureObjectives = [
    {
      id: 'obj3',
      name: 'Optimiser les ressources humaines',
      description: 'Objectif interne',
      deadline: '30/06/2025',
      status: 'En cours',
    },
    {
      id: 'obj4',
      name: 'Digitaliser les procédures',
      description: 'Projet de transformation numérique',
      deadline: '30/07/2025',
      status: 'Terminé',
    },
  ];

  get globalObjectiveCount(): number {
    return this.sirObjectives.length + this.structureObjectives.length;
  }
}
