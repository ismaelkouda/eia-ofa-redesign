import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-eia-contract',
  standalone: true,
  templateUrl: './eia-contract.component.html',
  styleUrls: ['./eia-contract.component.scss']
})
export class EiaContractComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Contrat EIA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
