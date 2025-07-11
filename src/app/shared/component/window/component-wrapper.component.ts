import { Component, Input, Inject, Optional, Type, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-component-wrapper',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-container *ngIf="component" [ngComponentOutlet]="component" [ngComponentOutletInjector]="componentInjector"></ng-container>
  `
})
export class ComponentWrapperComponent {
  @Input() component: Type<any> | null = null;
  @Input() injector: Injector | null = null;

  constructor(
    @Optional() @Inject('TYPE') private type: string,
    private defaultInjector: Injector
  ) {}

  get componentInjector(): Injector {
    // Utiliser l'injector passé en Input s'il est disponible
    if (this.injector) {
      return this.injector;
    }

    // Sinon, utiliser l'injector par défaut avec le type
    if (!this.type) {
      return this.defaultInjector;
    }

    // Créer un injector qui fournit le type comme valeur pour les composants qui en ont besoin
    return Injector.create({
      providers: [
        { provide: 'TYPE', useValue: this.type },
        { provide: 'type', useValue: this.type } // Pour les composants qui utilisent 'type' comme token
      ],
      parent: this.defaultInjector
    });
  }
} 