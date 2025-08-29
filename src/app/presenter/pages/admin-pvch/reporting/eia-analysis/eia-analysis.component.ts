import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-eia-analysis',
  standalone: true,
  templateUrl: './eia-analysis.component.html',
  styleUrls: ['./eia-analysis.component.scss']
})
export class EiaAnalysisComponent implements OnInit {

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Analyse EIA - Reporting PVCH');
  }
} 