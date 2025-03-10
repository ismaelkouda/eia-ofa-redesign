import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataModule } from "@data/data.module";

@NgModule({
  declarations: [],
  exports: [
    CommonModule,
  ],
  imports: [
    CommonModule,
    DataModule,
  ],
})
export class PresenterModule { }
