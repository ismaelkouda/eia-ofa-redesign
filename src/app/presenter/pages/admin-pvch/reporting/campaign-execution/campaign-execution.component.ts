import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-campaign-execution',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './campaign-execution.component.html',
  styleUrls: ['./campaign-execution.component.scss']
})
export class CampaignExecutionComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log('Campaign Execution Component initialized');
  }
}
