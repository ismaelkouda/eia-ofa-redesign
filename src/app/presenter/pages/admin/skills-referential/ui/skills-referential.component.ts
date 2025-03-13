import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-skills-referential',
  standalone: true,
  templateUrl: './skills-referential.component.html',
  styleUrls: ['./skills-referential.component.scss']
})
export class SkillsReferentialComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Réferentiel de compétences - HR-Perf centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
