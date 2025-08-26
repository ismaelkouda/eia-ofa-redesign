import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-agents-entities',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agents-entities.component.html',
  styleUrls: ['./agents-entities.component.scss']
})
export class AgentsEntitiesComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log('Agents-Entities Component initialized');
  }
}
