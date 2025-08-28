import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddAgentComponent } from './pages/admin-pvch/agent-repository/agents/add-agent/add-agent.component';

@NgModule({
  declarations: [
    AddAgentComponent
  ],
  exports: [
    CommonModule,
  ],
  imports: [
    CommonModule
  ],
})
export class PresenterModule { }
