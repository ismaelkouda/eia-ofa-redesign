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
}
