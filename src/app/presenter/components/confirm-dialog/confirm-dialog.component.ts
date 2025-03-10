import { Component, EventEmitter, Input, Output } from '@angular/core';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss'
})
export class ConfirmDialogComponent {
  @Input() showCancelButton: boolean = true;
  @Input() confirmButtonText: string = "Oui";
  @Input() cancelButtonText: string = "Non";
  @Input() title: string;
  @Input() text: string;
  @Output() confirmFunction = new EventEmitter<void>();

  showAlert() {
    Swal.fire({
      title: this.title,
      text: this.text,
      icon: 'question',
      confirmButtonText: this.confirmButtonText,
      cancelButtonText: this.cancelButtonText,
      showCancelButton: this.showCancelButton,
      showConfirmButton: true,
      showLoaderOnConfirm: true,
    }).then((result) => {
      if (result.isConfirmed) {
        this.confirmFunction.emit();
      } else {}
    });
  }
}
