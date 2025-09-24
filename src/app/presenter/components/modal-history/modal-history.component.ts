import { Component, Input, OnChanges, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { ColumnDefinition } from '@core/interfaces/table';
import { TranslateService } from '@ngx-translate/core';
import { TableComponent } from '../table/table.component';
import { InputTypeComponent } from '../filter/input-type/input-type.component';
import { History } from '@core/interfaces/history';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal-history',
  standalone: true,
  imports: [
    TableComponent,
    InputTypeComponent,
    CommonModule
  ],
  templateUrl: './modal-history.component.html',
  styleUrl: './modal-history.component.scss'
})
export class ModalHistoryComponent implements OnChanges {
  @Input() history: any[] = [];
  columns: ColumnDefinition[] = [];
  @Input() historySelected: History = {
    module: '',
    initiePar: {
      matricule: '',
      nom: '',
      prenoms: ''
    },
    adresseIP: '',
    agentUtilise: '',
    typeAction: '',
    action: '',
    matricule: '',
    data: []
  };

  @ViewChild('content', { static: true }) content!: TemplateRef<any>;

  constructor(
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.initColumns();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['historySelected'] && this.historySelected) {
      this.initColumns();
      if (this.historySelected.typeAction == 'Création') {
        this.columns.push(
          {
            field: 'value',
            header: this.translate.instant('HISTORY.DETAILS.COLUMNS.CURRENT_VALUE'),
          }
        );
      } else {
        this.columns.push(
          {
            field: 'previousValue',
            header: this.translate.instant('HISTORY.DETAILS.COLUMNS.BEFORE_VALUE'),
          },
          {
            field: 'currentValue',
            header: this.translate.instant('HISTORY.DETAILS.COLUMNS.AFTER_VALUE'),
          },
        );
      }
    }
  }

  private initColumns() {
    this.columns = [
      {
        field: 'key',
        header: this.translate.instant('HISTORY.DETAILS.COLUMNS.FIELD'),
        width: '350'
      }
      
    ];
  }

  getTemplate(): TemplateRef<any> {
    return this.content;
  }

  get detailsTitle() {
    return this.translate.instant('HISTORY.MODAL_TITLE');
  }
}
