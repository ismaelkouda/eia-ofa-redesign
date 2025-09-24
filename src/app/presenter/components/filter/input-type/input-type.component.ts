import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RadioButtonItem } from '@core/interfaces/filter';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { RadioButtonModule } from 'primeng/radiobutton';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-input-type',
  standalone: true,
  imports: [
    FormsModule,
    DropdownModule, 
    CommonModule, 
    InputTextModule, 
    RadioButtonModule, 
    CalendarModule
  ],
  templateUrl: './input-type.component.html',
  styleUrl: './input-type.component.scss'
})

export class InputTypeComponent implements OnInit {
  @Input() type: 'input' | 'dropdown' | 'date' | 'number' | 'radio-button' = 'input';
  @Input() data: any[] = [];
  @Input() radioButtonData: RadioButtonItem[] = [];
  @Input() placeholder: string = "";
  @Input() labelText: string = "";
  @Input() optionFilterLabel: string = "nom";
  @Input() required: boolean = false;
  @Input() isObject: boolean = true;
  @Input() disabled: boolean = false;
  @Input() textCenter: boolean = false;
  @Input() callbackFunction!: (message: any) => void;
  @Output() valueChange = new EventEmitter<any>();

  private _value: any = undefined;
  private valueChangeSubject = new Subject<any>(); 

  @Input()
  get value(): any {
    return this._value!;
  }

  set value(val: any) {
    this._value = val;
    this.valueChange.emit(this._value);
    this.valueChangeSubject.next(this._value);
  }

  ngOnInit(): void {
    // this.valueChangeSubject.pipe().subscribe((val) => {
    //   if (this.callbackFunction) {
    //     this.callbackFunction(val);
    //   }
    // });
  }

  triggerFunction(newValue?: any) {
    const valueToSend = newValue ?? this.value;
    console.log('triggerFunction', valueToSend);

    if (this.callbackFunction) {
      this.callbackFunction(valueToSend);
    }
  }

  onKeyPress(event: KeyboardEvent): boolean {
    // Si c'est un champ matricule, n'autoriser que les chiffres
    if (this.labelText === 'Matricule') {
      const char = String.fromCharCode(event.which);
      const isNumber = /[0-9]/.test(char);
      
      // Vérifier aussi la longueur actuelle
      const currentValue = (event.target as HTMLInputElement).value;
      if (currentValue.length >= 4) {
        event.preventDefault();
        return false;
      }
      
      if (!isNumber) {
        event.preventDefault();
        return false;
      }
    }
    return true;
  }

  onMatriculeInput(value: any): void {
    // Si c'est un champ matricule, nettoyer la valeur
    if (this.labelText === 'Matricule') {
      let cleanValue = value.replace(/\D/g, ''); // Garder seulement les chiffres
      
      // Limiter à 4 caractères
      if (cleanValue.length > 4) {
        cleanValue = cleanValue.substring(0, 4);
      }
      
      // Mettre à jour la valeur
      this.value = cleanValue;
      
      // Déclencher le callback pour notifier le parent
      this.triggerFunction();
    } else {
      // Pour les autres champs, utiliser le comportement normal
      this.triggerFunction();
    }
  }

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    
    // Si c'est un champ matricule, nettoyer la valeur
    if (this.labelText === 'Matricule') {
      let value = input.value.replace(/\D/g, ''); // Garder seulement les chiffres
      
      // Limiter à 4 caractères
      if (value.length > 4) {
        value = value.substring(0, 4);
      }
      
      // Mettre à jour la valeur
      this.value = value;
      input.value = value;
      
      // Déclencher le callback pour notifier le parent
      this.triggerFunction();
    } else {
      // Pour les autres champs, déclencher le callback normal
      this.triggerFunction();
    }
  }
}
