import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-organizational-structure',
  standalone: true,
  templateUrl: './organizational-structure.component.html',
  styleUrls: ['./organizational-structure.component.scss']
})
export class OrganizationalStructureComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Structure organisationnelle - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
