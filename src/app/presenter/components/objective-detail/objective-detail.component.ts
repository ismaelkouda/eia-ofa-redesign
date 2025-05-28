import { Component, Input, OnInit } from '@angular/core';
import { ObjectiveDefinitionComponent } from '@components/objective-detail/components/objective-definition/objective-definition.component';
import { KeyResultsComponent } from '@components/objective-detail/components/key-results/key-results.component';
import { EvaluationCriteriaComponent } from '@components/objective-detail/components/evaluation-criteria/evaluation-criteria.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-objective-detail',
  standalone: true,
  templateUrl: './objective-detail.component.html',
  imports: [
    ObjectiveDefinitionComponent,
    KeyResultsComponent,
    EvaluationCriteriaComponent,
    CommonModule,
    FormsModule,
    DropdownModule,
  ],
  styleUrls: ['./objective-detail.component.scss'],
})
export class ObjectiveDetailComponent implements OnInit {
  @Input() mode: 'view' | 'create' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;

  krCount = 0;
  maxKrs = 5;
  smartDefinition: {
    description?: string;
    cible?: string;
    delai?: string;
    indicateurs?: string;
  } = {};
  parentObjectives = [
    {
      label: 'Mettre en place une stratégie commerciale régionale innovante et mesurable',
      value: 1,
    },
    { label: 'Améliorer la performance des équipes terrain', value: 2 },
    { label: 'Réduire les coûts opérationnels de 10%', value: 3 },
    { label: 'Augmenter la satisfaction client de 20%', value: 4 },
    { label: 'Renforcer la présence digitale de la marque', value: 5 },
    { label: 'Optimiser la chaîne logistique', value: 6 },
    { label: 'Développer de nouveaux partenariats stratégiques', value: 7 },
    { label: 'Accroître les ventes dans les zones rurales', value: 8 },
  ];
  selectedParentObjective: any = null;

  ngOnInit(): void {
    this.updateKrCounter();
    console.info(this.category);
  }

  toggleAccordion(id: string): void {
    document.querySelectorAll('.accordion').forEach((acc) => acc.classList.remove('active'));
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
  }

  updateKrCounter(): void {
    const krCountSpan = document.getElementById('krCount');
    const addBtn = document.getElementById('addKrBtn') as HTMLButtonElement;
    const emptyState = document.getElementById('emptyKrState');

    if (krCountSpan) krCountSpan.textContent = this.krCount.toString();
    if (addBtn) {
      addBtn.disabled = this.krCount >= this.maxKrs;
      addBtn.textContent =
        this.krCount >= this.maxKrs ? 'Limite atteinte (5/5)' : '+ Ajouter un Résultat Clé';
    }
    if (emptyState) {
      emptyState.style.display = this.krCount === 0 ? 'block' : 'none';
    }
  }
}
