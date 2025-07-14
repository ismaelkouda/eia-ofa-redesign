import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Career } from '@domain/models/career.model';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';

@Component({
  selector: 'app-eia-career',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyDataComponent],
  templateUrl: './eia-career.component.html',
  styleUrls: ['./eia-career.component.scss']
})
export class EiaCareerComponent {
  @Input() career: Career | null = null;
  @Input() showFetchButton: boolean = true;
  @Input() isLoading: boolean = false;
  @Output() save = new EventEmitter<Career>();
  @Output() fetch = new EventEmitter<void>();


  onSave() {
    if (this.career) {
      this.save.emit(this.career);
    }
  }

  onFetch() {
    this.fetch.emit();
  }

  getAnswerForQuestion(questionId: string): { questionId: string; response: string } {
    if (!this.career) {
      this.career = { answers: [] };
    }
    
    if (!this.career.answers) {
      this.career.answers = [];
    }

    let answer = this.career.answers.find(a => a.questionId === questionId);
    if (!answer) {
      answer = { questionId, response: '' };
      this.career.answers.push(answer);
    }
    return answer;
  }

  getAnswerValue(questionId: string): string {
    const answer = this.getAnswerForQuestion(questionId);
    return answer.response;
  }

  setAnswerValue(questionId: string, value: string): void {
    const answer = this.getAnswerForQuestion(questionId);
    answer.response = value;
  }

  updateAnswerResponse(questionId: string, value: string): void {
    if (this.career?.answers) {
      const answer = this.career.answers.find(a => a.questionId === questionId);
      if (answer) {
        answer.response = value;
      }
    }
  }

  onInputChange(questionId: string, event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    if (target) {
      const value = target.value;
      this.setAnswerValue(questionId, value);
      this.updateAnswerResponse(questionId, value);
    }
  }

  getQuestionText(questionId: string): string {
    // Chercher dans les questions si disponibles
    if (this.career?.questions) {
      const question = this.career.questions.find(q => q.questionId === questionId);
      if (question) {
        return question.question;
      }
    }
    
    // Fallback : retourner l'ID de la question si le texte n'est pas trouvé
    return `Question ${questionId}`;
  }

  ngOnInit() {
    console.warn('[DEBUG] career reçu:', this.career);
  }

  hasQuestions(): boolean {
    const has = !!(this.career?.questions && this.career.questions.length > 0);
    if (!has) {
      console.warn('[DEBUG] hasQuestions() = false', this.career);
    }
    return has;
  }

  getQuestions(): any[] {
    return this.career?.questions || [];
  }

  hasAnswers(): boolean {
    const has = !!(this.career?.answers && this.career.answers.length > 0);
    if (!has) {
      console.warn('[DEBUG] hasAnswers() = false', this.career);
    }
    return has;
  }

  getAnswers(): any[] {
    return this.career?.answers || [];
  }
} 