import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputTypeComponent } from '@presenter/components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { AuthService } from 'src/app/application/services/auth/auth.service';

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
    InputTypeComponent
  ],
  templateUrl: './modal-profil.component.html',
  styleUrl: './modal-profil.component.scss'
})
export class ModalProfilComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() title: string;
  @Output() closeDialog = new EventEmitter<boolean>();
  @Output() onSubmit = new EventEmitter<void>();
  form: FormGroup;
  data: {
    civilite: '',
    nom: '',
    prenoms: '',
    contacts: '',
    dateNaissance: '',
  }
  isLoading: boolean;
  civilities: string[] = ['M.', 'Mme', "Mlle"]
  date: Date | undefined;
  matricule: string;
  email: string;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      nom: [undefined, [Validators.required]],
      prenoms: [undefined, [Validators.required]],
      civilite: [undefined, [Validators.required]],
      dateNaissance: [undefined, [Validators.required]],
      contacts: [undefined, [Validators.required]],
    })
  }

  ngOnInit(): void {
    this.getUserConnected();
  }

  onHide(): void {
    this.closeDialog.emit(false);
    this.resetErrors();
  }

  resetErrors() {
    this.form.get('nom')?.setValue(undefined);
    this.form.get('prenoms')?.setValue(undefined);
    this.form.get('civilite')?.setValue(undefined);
    this.form.get('dateNaissance')?.setValue(undefined);
    this.form.get('contact')?.setValue(undefined);

    this.form.get('nom')?.setErrors(null);
    this.form.get('prenoms')?.setErrors(null);
    this.form.get('civilite')?.setErrors(null);
    this.form.get('dateNaissance')?.setErrors(null);
    this.form.get('contact')?.setErrors(null);
  }

  update() {
    this.onSubmit.emit();
  }

  getUserConnected() {
    this.isLoading = true;
    this.authService.getUserConnected().subscribe({
      next: (result) => {
        const data = result.data;
        this.isLoading = false;
        
        this.matricule = data.matricule;
        this.email = data.email;

        this.form.patchValue({
          nom: data.nom,
          prenoms: data.prenoms,
          civilite: data.civilite,
          dateNaissance: new Date(data.dateNaissance),
          contacts: data.contacts
        })
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  updateProfile() {
    this.isLoading = true;
    const form = this.form.value;
    this.data = form;
    this.data.dateNaissance = form.dateNaissance.toISOString().slice(0, 10);

    this.authService.updateProfile(this.data).subscribe({
      next: () => {
        this.isLoading = false;
        this.onSubmit.emit();
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }
}
