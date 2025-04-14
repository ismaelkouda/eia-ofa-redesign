import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  standalone: true,
  imports: [FormsModule],
  styleUrls: ['./my-eia.component.scss']
})
export class MyEiaComponent implements OnInit {
  steps = [
    { id: 1, title: 'Tenue de Poste' },
    { id: 2, title: 'Performances' },
    { id: 3, title: 'Objectifs A+1' },
    { id: 4, title: 'Compétences Requises' },
    { id: 5, title: 'Carrière' },
    { id: 6, title: 'Synthèse' }
  ];

  currentStep = 1;
  currentStepData: any;

  options = [
    { label: 'Insuffisant (50)', value: 50 },
    { label: 'Point à améliorer (75)', value: 75 },
    { label: 'Adéquat / Réalisé (100)', value: 100 },
    { label: 'Exceptionnel (150)', value: 150 }
  ];

  selectedScore: number | null = null;
  totalScore = 0;
  evaluationsCount = 0;

  constructor() {}

  ngOnInit() {
    this.loadStepData();
  }

  loadStepData() {
    this.currentStepData = {
      title: 'Connaissance du poste',
      description: 'Évaluez votre maîtrise des activités de votre poste dans les délais impartis.'
    };
  }

  goToStep(stepId: number) {
    this.currentStep = stepId;
    this.selectedScore = null; // Reset
    this.loadStepData(); // Recharger l'objectif
  }

  saveEvaluation() {
    if (this.selectedScore) {
      this.totalScore += this.selectedScore;
      this.evaluationsCount++;
      alert('Évaluation enregistrée ✅');
      this.selectedScore = null;
    } else {
      alert('Veuillez sélectionner une note avant d’enregistrer ❗');
    }
  }
}
