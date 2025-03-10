import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-grafana-modal',
  standalone: true,
  imports: [
    ButtonModule,
    DialogModule
  ],
  templateUrl: './grafana-modal.component.html',
  styleUrls: ['./grafana-modal.component.scss'],
})
export class GrafanaModalComponent implements OnInit {
  @Input() bodyTitle: string = '';
  @Input() imageSrc: string = 'assets/images/statistics.svg';
  @Input() buttonLabel: string = 'Ouvrir le modal';
  @Input() modalHeader: string = 'Titre du Modal';
  @Input() iframeUrl: string | null = null;
  @Input() openOnLoad: boolean = false;
  @Output() modalClosed = new EventEmitter<void>();

  displayDialog: boolean = false;

  openDialog() {
    this.displayDialog = true;
  }

  ngOnInit(): void {
    if (this.openOnLoad) {
      this.displayDialog = true;
    }
  }

  closeDialog() {
    this.displayDialog = false;
    this.modalClosed.emit();
  }
}
