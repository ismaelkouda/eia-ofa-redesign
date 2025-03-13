import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-api-contract',
  standalone: true,
  templateUrl: './api-contract.component.html',
  styleUrls: ['./api-contract.component.scss']
})
export class ApiContractComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Contrat API - HR-Perf centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
