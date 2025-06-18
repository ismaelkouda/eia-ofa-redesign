import { Component } from '@angular/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { FilterComponent } from '@components/filter/filter.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-history-api',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    FilterComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
  ],
  templateUrl: './history-api.component.html',
  styleUrl: './history-api.component.scss',
})
export class HistoryApiComponent {}
