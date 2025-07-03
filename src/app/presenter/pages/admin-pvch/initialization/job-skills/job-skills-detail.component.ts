import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CompetenceRepository } from '@data/repositories/competences/competence.repository';

@Component({
  selector: 'app-job-skills-detail',
  standalone: true,
  templateUrl: './job-skills-detail.component.html',
  styleUrls: ['./job-skills-detail.component.scss']
})
export class JobSkillsDetailComponent implements OnInit {
  code: string | null = null;
  competences: any[] = [];

  activeTab: 'details' | 'history' = 'details';

  constructor(
    private route: ActivatedRoute,
    private competenceRepository: CompetenceRepository,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.code = this.route.snapshot.paramMap.get('code');
    this.competenceRepository.getCompetences().subscribe(comps => {
      this.competences = comps;
    });
  }

  goBack(): void {
    this.router.navigate(['/initialization/job-skills']);
  }
} 