import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTypeComponent } from '@presenter/components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { StorageService } from '@core/services/storage.service';

@Component({
  selector: 'app-modal-profil',
  standalone: true,
  imports: [
    DialogModule,
    ButtonModule,
    ReactiveFormsModule,
    TranslateModule,
    CommonModule,
    DropdownModule,
    CalendarModule,
    InputTypeComponent,
  ],
  templateUrl: './modal-profil.component.html',
  styleUrl: './modal-profil.component.scss',
})
export class ModalProfilComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() title: string;
  @Output() closeDialog = new EventEmitter<boolean>();
  isLoading: boolean;
  date: Date | undefined;
  user: any;
  constructor(private storageService: StorageService) {}

  async ngOnInit() {
    const user = await this.storageService.getData('user');
    this.user = user;
  }

  onHide(): void {
    this.closeDialog.emit(false);
  }
}
