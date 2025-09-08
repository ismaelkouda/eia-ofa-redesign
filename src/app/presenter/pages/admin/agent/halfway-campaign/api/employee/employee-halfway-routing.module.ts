import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeComponent } from '@presenter/pages/admin/agent/api-variations/employees/ui/employee.component';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';

const routes: Routes = [
  {
    path: ':type',
    component: EmployeeComponent,
    data: {
      reuseComponent: true,
      title: "API Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  providers: [
    HalfwayCampaignUseCases,
    HALFWAY_CAMPAIGN_PROVIDERS,
    { provide: 'HalfwayCampaignUseCases', useExisting: HalfwayCampaignUseCases },
    // Fallback providers
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ]
})
export class EmployeeHalfwayRoutingModule { }
