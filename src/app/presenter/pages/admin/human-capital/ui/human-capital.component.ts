import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-human-capital',
  standalone: true,
  templateUrl: './human-capital.component.html',
  styleUrls: ['./human-capital.component.scss']
})
export class HumanCapitalComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Capital Humain - HR-Perf centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
