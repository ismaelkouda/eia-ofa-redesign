import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-data',
  standalone: true,
  imports: [],
  templateUrl: './empty-data.component.html',
  styleUrl: './empty-data.component.scss'
})
export class EmptyDataComponent {
  @Input() message = "Aucune donnée"

}
