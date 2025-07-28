import { NgModule } from '@angular/core';
import { HeadingEvaluationRepository } from '@domain/services/heading-evaluation.repository';
import { HeadingEvaluationRepositoryImpl } from '@data/repositories/heading-evaluation.repository.impl';
import { DIGITAL_SPACE_REPOSITORY } from '@core/tokens/digital-space-repository.token';
import { DigitalSpaceRepositoryImpl } from '@data/repositories/digital-space.repository.impl';

@NgModule({
  providers: [
    {
      provide: HeadingEvaluationRepository,
      useClass: HeadingEvaluationRepositoryImpl,
    },
    {
      provide: DIGITAL_SPACE_REPOSITORY,
      useClass: DigitalSpaceRepositoryImpl,
    },
  ],
  exports: [],
})
export class DataModule {}
