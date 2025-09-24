import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { SupervisionProfilesService } from '../../data-access/services/supervision-profiles.service';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { AgentOperator } from '@presenter/pages/admin/management/human-capital-operators/agent-operators/data-access/interfaces/agent-operator';
import { SupervisionProfile } from '../../data-access/interfaces/supervision-profile';

@Component({
  selector: 'app-reassign-agent',
  standalone: true,
  imports: [
    ButtonModule,
    DropdownModule,
    FormsModule
  ],
  templateUrl: './reassign-agent.component.html',
  styleUrl: './reassign-agent.component.scss'
})
export class ReassignAgentComponent implements OnInit {
  @ViewChild('modal', { static: true }) content!: TemplateRef<any>;
  @Output() reloadAgents = new EventEmitter<void>();
  @Output() reloadDisable = new EventEmitter<void>();
  isLoading: boolean = false;
  @Input() selectedAgents: AgentOperator[];
  supervisionProfiles: SupervisionProfile[] = [];
  supervisionProfileSelected: SupervisionProfile;
  matricules: AssignmentRequest = {
    matriculeAgents: [],
    niveauHUniqId: ""
  };
  
  constructor(
    private supervisionProfileService: SupervisionProfilesService,
    private notificationService: NotificationService,
    private router: Router,
    private ngbModal: NgbModal
  ) { }

  ngOnInit(): void {
    this.loadSupervisionProfileDatas();
  }

  loadSupervisionProfileDatas(): void {
    this.supervisionProfileService.loadSupervisionProfileDatas(1).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.supervisionProfiles = result.data;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  reassignAgents() {
    this.isLoading = true;
    
    for (let agent of this.selectedAgents) {
      this.matricules.matriculeAgents.push(agent.matricule)
    }

    this.supervisionProfileService.reassignAgent(this.matricules, this.supervisionProfileSelected.uniqId).subscribe({
      next: (result) => {
        if (result.error === false) {
          this.notificationService.success("Agent(s) affecté(s) au niveau avec succès!");
          this.ngbModal.dismissAll();
          this.matricules.matriculeAgents = [];
          this.selectedAgents = [];
          this.reloadAgents.emit();
          this.reloadDisable.emit();
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  getTemplate(): TemplateRef<any> {
    return this.content;
  }
}
