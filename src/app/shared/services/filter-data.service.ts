import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { Classification, Position, OrganizationalEntity } from '@domain/modules/campaign-settings/models/campaign-settings.model';

export interface FilterOptions {
  classifications: Classification[];
  positions: Position[];
  structures: OrganizationalEntity[];
}

@Injectable({
  providedIn: 'root'
})

export class FilterDataService {
  private filterDataSubject = new BehaviorSubject<FilterOptions>({
    classifications: [],
    positions: [],
    structures: []
  });

  public filterData$ = this.filterDataSubject.asObservable();

  constructor(private campaignSettingsUseCases: CampaignSettingsUseCases) {}

  initFilterItems(): Observable<FilterOptions> {
    return combineLatest([
      this.campaignSettingsUseCases.getClassifications(),
      this.campaignSettingsUseCases.getPositions(),
      this.campaignSettingsUseCases.getOrganizationalEntitiesSelect()
    ]).pipe(
      map(([classifications, positions, structures]) => {
        const filterData = {
          classifications,
          positions,
          structures
        };
        return filterData;
      }),
      tap(filterData => {
        this.filterDataSubject.next(filterData);
      })
    );
  }

  getClassifications(): Observable<Classification[]> {
    return this.filterData$.pipe(
      map(data => data.classifications)
    );
  }

  getPositions(): Observable<Position[]> {
    return this.filterData$.pipe(
      map(data => data.positions)
    );
  }

  getStructures(): Observable<OrganizationalEntity[]> {
    return this.filterData$.pipe(
      map(data => data.structures)
    );
  }

  // Méthodes utilitaires pour formater les données pour les dropdowns
  getClassificationOptions(): Observable<{ value: string; label: string }[]> {
    return this.getClassifications().pipe(
      map(classifications => 
        classifications.map(classification => ({
          value: classification.code,
          label: `${classification.code} - ${classification.description}`
        }))
      )
    );
  }

  getCategoryOptions(classificationCode?: string): Observable<{ value: string; label: string }[]> {
    return this.getClassifications().pipe(
      map(classifications => {
        let categories: { value: string; label: string }[] = [];
        
        if (classificationCode) {
          const classification = classifications.find(c => c.code === classificationCode);
          if (classification) {
            categories = classification.categories.map(category => ({
              value: category.code,
              label: category.code
            }));
          }
        } else {
          // Si aucune classification n'est sélectionnée, retourner toutes les catégories
          classifications.forEach(classification => {
            classification.categories.forEach(category => {
              categories.push({
                value: category.code,
                label: `${category.code} (${classification.description})`
              });
            });
          });
        }
        return categories;
      })
    );
  }

  getPositionOptions(): Observable<{ value: string; label: string }[]> {
    return this.getPositions().pipe(
      map(positions => 
        positions.map(position => ({
          value: position.code,
          label: position.nameString
        }))
      )
    );
  }

  getStructureOptions(): Observable<{ value: string; label: string }[]> {
    return this.getStructures().pipe(
      map(structures => 
        structures.map(structure => ({
          value: structure.code,
          label: structure.name || structure.code
        }))
      )
    );
  }
} 