import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-ofa-proposal',
  standalone: true,
  templateUrl: './ofa-proposal.component.html',
  styleUrls: ['./ofa-proposal.component.scss']
})
export class OfaProposalComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Proposition OFA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
