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
    console.log('FilterDataService.initFilterItems appelé');
    return combineLatest([
      this.campaignSettingsUseCases.getClassifications(),
      this.campaignSettingsUseCases.getPositions(),
      this.campaignSettingsUseCases.getOrganizationalEntitiesSelect()
    ]).pipe(
      map(([classifications, positions, structures]) => {
        console.log('Données reçues de l\'API:', { classifications, positions, structures });
        const filterData = {
          classifications,
          positions,
          structures
        };
        console.log('FilterData à stocker:', filterData);
        return filterData;
      }),
      tap(filterData => {
        console.log('Mise à jour du BehaviorSubject avec:', filterData);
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
    console.log('FilterDataService.getCategoryOptions appelé avec:', classificationCode);
    return this.getClassifications().pipe(
      map(classifications => {
        console.log('Classifications reçues:', classifications);
        let categories: { value: string; label: string }[] = [];
        
        if (classificationCode) {
          const classification = classifications.find(c => c.code === classificationCode);
          console.log('Classification trouvée:', classification);
          if (classification) {
            categories = classification.categories.map(category => ({
              value: category.code,
              label: category.code
            }));
            console.log('Catégories mappées:', categories);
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
        
        console.log('Catégories finales retournées:', categories);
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