import { NgModule } from '@angular/core';
import { HeadingEvaluationRepository } from '@domain/services/heading-evaluation.repository';
import { HeadingEvaluationRepositoryImpl } from '@data/repositories/heading-evaluation.repository.impl';

@NgModule({
  providers: [
    {
      provide: HeadingEvaluationRepository,
      useClass: HeadingEvaluationRepositoryImpl,
    },
  ],
  exports: [],
})
export class DataModule {}
