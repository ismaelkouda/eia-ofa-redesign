import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-employee-halfway-details',
  templateUrl: './employee-halfway-details.component.html',
  standalone: true,
  imports: [],
  styleUrls: ['./employee-halfway-details.component.scss'],
})
export class EmployeeHalfwayDetailsComponent implements OnInit {
  matricule: string = '';
  type: string = '';

  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.matricule = params['matricule'];
      this.type = params['type'];
      this.title.setTitle(`Employee Details - ${this.matricule} - EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.`);
      // Ici, relancer le chargement des données si besoin
    });
  }
} 