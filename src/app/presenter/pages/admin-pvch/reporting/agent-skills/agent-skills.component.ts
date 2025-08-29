import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-agent-skills',
  standalone: true,
  templateUrl: './agent-skills.component.html',
  styleUrls: ['./agent-skills.component.scss']
})
export class AgentSkillsComponent implements OnInit {

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Compétences des agents - Reporting PVCH');
  }
} 