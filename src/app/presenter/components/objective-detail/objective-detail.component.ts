import { Component, OnInit } from '@angular/core';
import { ObjectiveDefinitionComponent } from '@components/objective-detail/components/objective-definition/objective-definition.component';
import { KeyResultsComponent } from '@components/objective-detail/components/key-results/key-results.component';
import { EvaluationCriteriaComponent } from '@components/objective-detail/components/evaluation-criteria/evaluation-criteria.component';

@Component({
  selector: 'app-objective-detail',
  standalone: true,
  templateUrl: './objective-detail.component.html',
  imports: [ObjectiveDefinitionComponent, KeyResultsComponent, EvaluationCriteriaComponent],
  styleUrls: ['./objective-detail.component.scss'],
})
export class ObjectiveDetailComponent implements OnInit {
  krCount = 0;
  maxKrs = 5;

  ngOnInit(): void {
    this.updateKrCounter();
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

  addKeyResult(): void {
    if (this.krCount >= this.maxKrs) return;
    this.krCount++;

    const krHtml = `
      <div class="kr-item" id="kr-${this.krCount}">
        <div class="kr-number">${this.krCount}</div>
        <input type="text" class="kr-input" placeholder="Décrivez un résultat clé mesurable..." maxlength="120" />
        <button class="kr-remove-btn" (click)="removeKeyResult(${this.krCount})" title="Supprimer">×</button>
      </div>
    `;

    const container = document.getElementById('krContainer');
    if (container) container.insertAdjacentHTML('beforeend', krHtml);

    this.updateKrCounter();
  }

  removeKeyResult(id: number): void {
    const item = document.getElementById(`kr-${id}`);
    if (item) item.remove();
    this.krCount--;
    this.updateKrCounter();
  }
}
