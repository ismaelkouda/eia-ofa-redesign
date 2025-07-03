import { Routes } from '@angular/router';
import { ExercisesComponent } from './exercises/exercises.component';
import { JobSkillsComponent } from './job-skills/job-skills.component';
import { JobSkillsDetailComponent } from './job-skills/job-skills-detail.component';
import { AgentObjectivesComponent } from './agent-objectives/agent-objectives.component';
import { AgentsComponent } from './agents/agents.component';
import { StructuresComponent } from './structures/structures.component';
import { EvaluationTrackingComponent } from './evaluation-tracking/evaluation-tracking.component';
import { HierarchyAssignmentComponent } from './hierarchy-assignment/hierarchy-assignment.component';
import { TransferredAgentsComponent } from './transferred-agents/transferred-agents.component';
import { InterviewPlannerComponent } from './interview-planner/interview-planner.component';

export const pages: Routes = [
  { path: 'exercises', component: ExercisesComponent },
  { path: 'job-skills', component: JobSkillsComponent },
  { path: 'job-skills/:code', component: JobSkillsDetailComponent },
  { path: 'agent-objectives', component: AgentObjectivesComponent },
  { path: 'agents', component: AgentsComponent },
  { path: 'structures', component: StructuresComponent },
  { path: 'evaluation-tracking', component: EvaluationTrackingComponent },
  { path: 'hierarchy-assignment', component: HierarchyAssignmentComponent },
  { path: 'transferred-agents', component: TransferredAgentsComponent },
  { path: 'interview-planner', component: InterviewPlannerComponent },
]; 