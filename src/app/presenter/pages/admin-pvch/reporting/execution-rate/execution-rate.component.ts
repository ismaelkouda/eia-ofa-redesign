import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-execution-rate',
  standalone: true,
  templateUrl: './execution-rate.component.html',
  styleUrls: ['./execution-rate.component.scss']
})
export class ExecutionRateComponent implements OnInit {

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Taux d\'exécution - Reporting PVCH');
  }
} 