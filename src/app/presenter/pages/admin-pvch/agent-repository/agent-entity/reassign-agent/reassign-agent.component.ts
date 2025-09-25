import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { NotificationService } from '@core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { AgentsEntityService } from '../services/agent-entity.service';
import { AgentOperatorEntity } from '@domain/entities/agent-operator.entity';

@Component({
  selector: 'app-reassign-agent',
  standalone: true,
  imports: [
    ButtonModule,
    DropdownModule,
    FormsModule,
  ],
  templateUrl: './reassign-agent.component.html',
  styleUrl: './reassign-agent.component.scss'
})
export class ReassignAgentComponent implements OnInit {
  @ViewChild('modal', { static: true }) content!: TemplateRef<any>;
  @Output() reloadAgents = new EventEmitter<void>();
  @Output() reloadDisable = new EventEmitter<void>();
  isLoading: boolean = false;
  @Input() selectedAgents: AgentOperatorEntity[];
  supervisionProfiles: any[] = [];
  supervisionProfileSelected: any;
  payload: any = {
    employeeIds: [],
    sourceOrganizationalEntityCode: '',
    targetOrganizationalEntityCode: '',
  };

  constructor(
    private agentsEntityService: AgentsEntityService,
    private notificationService: NotificationService,
    private ngbModal: NgbModal,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('id')!;
    this.payload.sourceOrganizationalEntityCode = code;
    this.loadSupervisionProfileDatas();
  }

  loadSupervisionProfileDatas(): void {
    this.agentsEntityService.getAgents(1).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.supervisionProfiles = result.data.data;
          console.log("supervisionProfiles", this.supervisionProfiles);
          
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
      this.payload.employeeIds.push({ employeeId: agent.employeeId });
    }
    this.payload.targetOrganizationalEntityCode = this.supervisionProfileSelected.organizationalEntityCode;

    this.agentsEntityService.reassignAgent(this.payload).subscribe({
      next: (result) => {
        if (result.error === false) {
          this.notificationService.success("Agent(s) affecté(s) au niveau avec succès!");
          this.ngbModal.dismissAll();
          this.payload.employeeId = [];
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
