import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ObjectiveDetailComponent } from '@components/objective-detail/objective-detail.component';

@Component({
  selector: 'app-objective-detail-modal',
  template: `
    <div
      class="modal-header bg-success text-white d-flex justify-content-between align-items-center position-relative"
    >
      <h4 class="modal-title text-uppercase text-white fw-bold m-0">
        {{ modalTitle }}
      </h4>

      <div class="campaign-title-wrapper position-absolute start-50 translate-middle-x">
        <span class="campaign-title"> CAMPAGNE API {{ annee }} </span>
      </div>

      <button
        type="button"
        class="btn-close btn-close-white"
        aria-label="Close"
        (click)="activeModal.dismiss()"
      ></button>
    </div>

    <div class="modal-body p-0">
      <app-objective-detail
        [mode]="mode"
        [objective]="objective"
        [employee]="employee"
        [category]="category"
      ></app-objective-detail>
    </div>
  `,
  styles: [
    `
      ::ng-deep .modal-dialog {
        width: 100vw;
        height: 100vh;
        margin: 0;
        max-width: 100vw;
      }

      ::ng-deep .modal-content {
        height: 100%;
        border-radius: 0;
      }

      ::ng-deep .modal-body {
        height: 100%;
        padding: 0;
        overflow: hidden;
      }

      .fw-800 {
        font-weight: 800;
      }

      .campaign-title-wrapper {
        z-index: 1;
        pointer-events: none;
      }

      .campaign-title {
        font-size: 1.2rem;
        font-weight: 700;
        padding: 0.25rem 1rem;
        border: 2px solid #fff;
        border-radius: 30px;
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
        white-space: nowrap;
      }

      .btn-close-white {
        filter: invert(1) grayscale(100%) brightness(200%);
        opacity: 1;

        &:hover,
        &:focus {
          opacity: 0.8;
        }
      }
    `,
  ],
  standalone: true,
  imports: [ObjectiveDetailComponent],
})
export class ObjectiveDetailModalComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;
  public annee: string = '2025';
  
  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    this.updateAnnee();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.updateAnnee();
    }
  }

  private updateAnnee(): void {
    if (this.objective && this.objective.year) {
      this.annee = this.objective.year.toString();
    } else {
      // Fallback sur l'année courante si pas d'année dans l'objectif
      this.annee = new Date().getFullYear().toString();
    }
  }

  get modalTitle(): string {
    return this.mode === 'create' ? "Ajout d'un objectif" : "Détails de l'objectif";
  }
}
