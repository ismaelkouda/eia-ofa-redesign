import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ApiVariationsRepository } from '@domain/modules/api-variations/repositories/api-variations.repository';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';
import { ApiVariationsEndpoints } from '@core/constants/modules/api-variations/api-variations.endpoints';
import { StorageService } from '@core/services/storage.service';
import { SaveAchievementsRequest, SaveAchievementsResponse } from '@core/interfaces/achievements.interface';
import { QUARTER_FIELD_MAPPING } from '@core/constants/quarter.enum';
import { HttpHeadersService } from '@core/services/http-headers.service';

@Injectable()
export class ApiVariationsRepositoryImpl implements ApiVariationsRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
    private storageService: StorageService,
  ) { }

  getAllStrategicAxis(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${ApiVariationsEndpoints.GET_ALL_STRATEGIC_AXIS}`);
  }

  getAll(data: any): Observable<ApiVariation[]> {
    return this.http.post<ApiVariation[]>(`${this.baseUrl}${ApiVariationsEndpoints.GET_ALL}`, {
      strategicAxisUniqId: data,
    });
  }

  getAllN1(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_ALL_N1}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getAllN2(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_ALL_N2}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getAllCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_ALL_COLLABORATORS}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getMyDirection(data: any): Observable<ApiVariation[]> {
    return this.http.post<ApiVariation[]>(
      `${this.baseUrl}${ApiVariationsEndpoints.GET_MY_DIRECTION}`,
      data
    );
  }

  getMyStructure(data: any): Observable<ApiVariation[]> {
    return this.http.post<ApiVariation[]>(
      `${this.baseUrl}${ApiVariationsEndpoints.GET_MY_STRUCTURE}`,
      data
    );
  }

  getMyAPI(): Observable<ApiVariation[]> {
    return this.http.get<ApiVariation[]>(`${this.baseUrl}${ApiVariationsEndpoints.GET_MY_API}`);
  }

  findOne(code: string): Observable<ApiVariation> {
    return this.http.get<ApiVariation>(
      `${this.baseUrl}${ApiVariationsEndpoints.FIND_ONE.replace('{code}', code)}`,
    );
  }

  findOneForEvaluation(code: string, context: 'submitted' | 'normal' | 'simulated' = 'normal'): Observable<ApiVariation> {
    return this.http.get<ApiVariation>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/${code}/${context}`,
    );
  }

  evaluateObjectiveAutoEvaluation(code: string, payload: any): Observable<any> {
    const formData = new FormData();
    Object.keys(payload).forEach(key => {
      if (payload[key] !== null && payload[key] !== undefined) {
        formData.append(key, payload[key]);
      }
    });
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/evaluate/${code}`,
      formData
    );
  }

  enable(code: string): Observable<void> {
    return this.http.get<void>(
      `${this.baseUrl}${ApiVariationsEndpoints.ENABLE.replace('{code}', code)}`,
    );
  }

  disable(code: string): Observable<void> {
    return this.http.get<void>(
      `${this.baseUrl}${ApiVariationsEndpoints.DISABLE.replace('{code}', code)}`,
    );
  }

  create(payload: FormData): Observable<ApiVariation> {
    return this.http.post<ApiVariation>(`${this.baseUrl}${ApiVariationsEndpoints.STORE}`, payload);
  }

  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation> {
    return this.http.post<ApiVariation>(
      `${this.baseUrl}${ApiVariationsEndpoints.UPDATE.replace('{code}', code)}`,
      payload,
    );
  }

  scheduleAPI(apiNumber: string, planForDate: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.SCHEDULE_API}`, {
      apiNumber,
      planForDate
    });
  }

  getMyObjectives(strategicAxisUniqId: string, employeeId: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.GET_MY_OBJECTIVES}`, {
      strategicAxisUniqId,
      employeeId,
    });
  }

  getMyObjectivesAchievements(strategicAxisUniqId: string, employeeId: string, period: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}goal-setting/v1.0/objectives/my-objectives-achievements`, {
      strategicAxisUniqId,
      employeeId,
      period,
    });
  }

  fixObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.FIX_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  storeObjective(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.STORE_OBJECTIVE}`,
      payload
    );
  }

  updateObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.UPDATE_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  fixAllObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.FIX_ALL_OBJECTIVES}`,
      payload
    );
  }

  getMyParentsObjectives(strategicAxisUniqId: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${ApiVariationsEndpoints.GET_MY_PARENTS_OBJECTIVES}?strategicAxisUniqId=${strategicAxisUniqId}`);
  }

  bulkReviewObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.BULK_REVIEW_OBJECTIVES}`,
      payload
    );
  }

  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.BULK_ACCEPT_OBJECTIVES}`,
      payload
    );
  }

  bulkValidateObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.BULK_VALIDATE_OBJECTIVES}`,
      payload
    );
  }

  bulkApproveObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.BULK_APPROVE_OBJECTIVES}`,
      payload
    );
  }

  bulkCompleteObjectives(apiEvalNumber: string, payload: FormData): Observable<any> {
    // Ajouter l'apiEvalNumber au payload au lieu de l'URL
    payload.append('apiEvalNumber', apiEvalNumber);
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/complete`,
      payload
    );
  }

  completeObjective(objectiveId: string, payload: FormData): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/complete/${objectiveId}`,
      payload
    );
  }

  acceptObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.ACCEPT_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  validateObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.VALIDATE_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  validateObjectiveEvaluation(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.VALIDATE_OBJECTIVE_EVALUATION.replace('{code}', code)}`,
      payload
    );
  }

  approveObjectiveEvaluation(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.APPROVE_OBJECTIVE_EVALUATION.replace('{code}', code)}`,
      payload
    );
  }

  approveObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.APPROVE_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  reviewObjective(code: string, payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}${ApiVariationsEndpoints.REVIEW_OBJECTIVE.replace('{code}', code)}`,
      payload
    );
  }

  getMyApiStatus(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${ApiVariationsEndpoints.MY_API_STATUS}`);
  }

  // EIA Methods
  getEiaN1(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_EIA_N1}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getEiaN2(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_EIA_N2}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getMyEia(campaignType?: 'halfway' | 'final'): Observable<any> {
    return from(this.storageService.getData('user')).pipe(
      switchMap((user) => {
        const employeeId = user?.employeeId;
        if (!employeeId) {
          throw new Error('Employee ID not found in user data');
        }
        const payload = {
          employeeId,
          campaignType: campaignType || 'halfway', // Par défaut mi-parcours pour la compatibilité
          timestamp: Date.now() // Ajouter un timestamp pour éviter le cache
        };

        return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.GET_MY_EIA}`, payload);
      })
    );
  }

  getEvaluationSheet(eiaNumber: string, typeSheet: string): Observable<any> {
    // Encoder l'eiaNumber pour éviter les problèmes avec les caractères spéciaux
    const encodedEiaNumber = encodeURIComponent(eiaNumber);
    const url = ApiVariationsEndpoints.GET_EVALUATION_SHEET
      .replace('{employeeId}', encodedEiaNumber)
      .replace('{typeSheet}', typeSheet);

    // Détecter le type de campagne basé sur l'eiaNumber
    const campaignType = eiaNumber.includes('FINALE') ? 'FINAL' : 'HALFWAY';
    return this.http.get<any>(`${this.baseUrl}${url}`);
  }

  getEvaluationSheetByType(eiaNumber: string, typeSheet: string): Observable<any> {
    // Encoder l'eiaNumber pour éviter les problèmes avec les caractères spéciaux
    const encodedEiaNumber = encodeURIComponent(eiaNumber);
    const url = ApiVariationsEndpoints.GET_EVALUATION_SHEET_BY_TYPE
      .replace('{employeeId}', encodedEiaNumber)
      .replace('{typeSheet}', typeSheet);

    // Détecter le type de campagne basé sur l'eiaNumber
    const campaignType = eiaNumber.includes('FINALE') ? 'FINAL' : 'HALFWAY';
    return this.http.get<any>(`${this.baseUrl}${url}`);
  }

  getApiEvaluationNotes(eiaNumber: string, typeSheet: string): Observable<any> {
    // Encoder l'eiaNumber pour éviter les problèmes avec les caractères spéciaux
    const encodedEiaNumber = encodeURIComponent(eiaNumber);
    const url = ApiVariationsEndpoints.GET_API_EVALUATION_NOTES
      .replace('{employeeId}', encodedEiaNumber)
      .replace('{typeSheet}', typeSheet);

    return this.http.get<any>(`${this.baseUrl}${url}`);
  }

  getGlobalSynthese(eiaNumber: string, typeSheet: string): Observable<any> {
    // Encoder l'eiaNumber pour éviter les problèmes avec les caractères spéciaux
    const encodedEiaNumber = encodeURIComponent(eiaNumber);
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GLOBAL_SYNTHESE
      .replace('{employeeId}', encodedEiaNumber)
      .replace('{typeSheet}', typeSheet)}`;
    return this.http.get<any>(url);
  }

  submitEvaluation(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.SUBMIT_EVALUATION}`, payload);
  }

  completeEvaluation(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.COMPLETE_EVALUATION}`, payload);
  }

  validateEvaluation(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.VALIDATE_EVALUATION}`, payload);
  }

  approveEvaluation(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.APPROVE_EVALUATION}`, payload);
  }

  scheduleEIA(eiaNumber: string, planForDate: string): Observable<any> {
    // Encoder l'eiaNumber pour éviter les problèmes avec les caractères spéciaux
    const encodedEiaNumber = encodeURIComponent(eiaNumber);
    return this.http.post<any>(`${this.baseUrl}${ApiVariationsEndpoints.SCHEDULE_EIA}`, {
      eiaNumber: encodedEiaNumber,
      planForDate
    });
  }

  // API Campaign Methods (Halfway & Final)
  getApiN1(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_API_N1}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getApiN2(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_API_N2}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getApiAllCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_API_ALL_COLLABORATORS}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  getMyStructureCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_MY_STRUCTURE_COLLABORATORS}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getMyStructureCollaboratorsApi(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}${ApiVariationsEndpoints.GET_MY_STRUCTURE_COLLABORATORS_API}?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get<any>(url);
  }

  hierarchicalAttachment(payload: { eiaNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.HIERARCHICAL_ATTACHMENT}`;
    const headers = HttpHeadersService.modalRequest();
    return this.http.post<any>(url, payload, { headers });
  }

  updateHierarchicalAttachment(payload: { apiNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.UPDATE_HIERARCHICAL_ATTACHMENT}`;
    const headers = HttpHeadersService.modalRequest();
    return this.http.post<any>(url, payload, { headers });
  }

  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.UPDATE_API_HIERARCHICAL_ATTACHMENT}`;
    const headers = HttpHeadersService.modalRequest();
    return this.http.post<any>(url, payload, { headers });
  }

  getTrainingDemandsSkillsToDevelop(eiaNumber: string, typeSheet: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_DEMANDS_SKILLS_TO_DEVELOP
      .replace('{eiaNumber}', eiaNumber)
      .replace('{typeSheet}', typeSheet)}`;
    return this.http.get<any>(url);
  }

  getTrainingDemandsEmployeeSkill(eiaNumber: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_DEMANDS_EMPLOYEE_SKILL
      .replace('{eiaNumber}', eiaNumber)}`;
    return this.http.get<any>(url);
  }

  getTrainingDemandsOther(eiaNumber: string, typeSheet: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_DEMANDS_OTHER
      .replace('{eiaNumber}', eiaNumber)
      .replace('{typeSheet}', typeSheet)}`;
    return this.http.get<any>(url);
  }

  getTrainingCatalogTypes(): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_CATALOG_TYPES}`;
    return this.http.get<any>(url);
  }

  getTrainingCatalogs(): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_CATALOGS}`;
    return this.http.get<any>(url);
  }

  getTrainingDomainsByType(trainingType: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_DOMAINS_BY_TYPE}`;
    const payload = { trainingType };
    return this.http.post<any>(url, payload);
  }

  saveTrainingDemand(payload: any): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.SAVE_TRAINING_DEMAND}`;
    return this.http.post<any>(url, payload);
  }

  saveTrainingSkillToDevelop(payload: any): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.SAVE_TRAINING_SKILL_TO_DEVELOP}`;
    return this.http.post<any>(url, payload);
  }

  getTrainingHistory(payload: { employeeId: string; date?: string; year?: string; trainingType?: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_HISTORY}`;
    return this.http.post<any>(url, payload);
  }

  cancelTrainingDemand(trainingDemandId: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.CANCEL_TRAINING_DEMAND.replace('{trainingDemandId}', trainingDemandId)}`;
    return this.http.get<any>(url);
  }

  deleteTrainingDemand(trainingDemandId: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.DELETE_TRAINING_DEMAND.replace('{trainingDemandId}', trainingDemandId)}`;
    return this.http.delete<any>(url);
  }

  getTrainingDemandDetails(payload: { eiaNumber: string; trainingDemandId: string; demandType: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_TRAINING_DEMAND_DETAILS}`;
    return this.http.post<any>(url, payload);
  }

  getSkillLevelReferences(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${ApiVariationsEndpoints.GET_SKILL_LEVEL_REFERENCES}`);
  }

  saveAchievements(request: SaveAchievementsRequest): Observable<SaveAchievementsResponse> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.SAVE_ACHIEVEMENTS.replace('{code}', request.objectiveCode)}`;

    // Créer le FormData selon la structure demandée
    const formData = new FormData();

    // Ajouter la period au FormData
    formData.append('period', request.period.toString());

    // Mapper les réalisations selon le format attendu
    request.achievements.forEach(achievement => {
      const fieldName = QUARTER_FIELD_MAPPING[request.quarter];
      if (fieldName) {
        formData.append(`okrAchievements[${achievement.okrId}][${fieldName}]`, achievement.achievement);
      }
    });
    return this.http.post<SaveAchievementsResponse>(url, formData);
  }

  evaluateObjective(objectiveCode: string, payload: any, context: 'submitted' | 'normal' | 'simulated' = 'normal'): Observable<any> {
    const url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/${objectiveCode}/${context}`;

    // Convertir le payload en FormData pour gérer l'upload de fichier
    const formData = new FormData();

    // Ajouter tous les champs du payload au FormData
    Object.keys(payload).forEach(key => {
      if (payload[key] !== null && payload[key] !== undefined) {
        formData.append(key, payload[key]);
      }
    });

    return this.http.post<any>(url, formData);
  }

  getEmployeeJournal(apiNumber: string): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_EMPLOYEE_JOURNAL.replace('{apiNumber}', apiNumber)}`;
    return this.http.get<any>(url);
  }

  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    const payload = {
      apiEvalNumber: employeeId,
      planForDate
    };
    return this.http.post(`${this.baseUrl}api-variations/plan`, payload);
  }

  acceptEvaluation(objectiveCodeOrPayload: string | any, payload?: { acceptedComment: string }, context?: 'evaluation' | 'declination'): Observable<any> {
    // Si le premier paramètre est un string, c'est la nouvelle signature
    if (typeof objectiveCodeOrPayload === 'string') {
      // Choisir l'endpoint selon le contexte (par défaut évaluation pour compatibilité)
      const endpoint = context === 'declination'
        ? `goal-setting/v1.0/objectives/accept/${objectiveCodeOrPayload}`
        : `goal-setting/v1.0/ipa-evaluations/objectives/accept/${objectiveCodeOrPayload}`;

      return this.http.post(`${this.baseUrl}${endpoint}`, payload!);
    }

    // Si c'est un appel avec un seul paramètre (ancienne signature), utiliser l'endpoint par défaut
    if (payload === undefined && context === undefined) {
      const oldPayload = objectiveCodeOrPayload;
      if (oldPayload.eiaNumber) {
        const newPayload = {
          apiEvalNumber: oldPayload.eiaNumber,
          acceptedComment: oldPayload.acceptedComment || oldPayload.comment || ''
        };
        return this.http.post(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/accept`, newPayload);
      }

      return this.http.post(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/accept`, oldPayload);
    }

    // Fallback pour les autres cas (ne devrait pas arriver)
    return this.http.post(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/accept`, objectiveCodeOrPayload);
  }

  acceptEiaEvaluation(payload: any): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.ACCEPT_EVALUATION}`;
    return this.http.post(url, payload);
  }

  // Méthodes spécifiques pour EIA (utilisent les endpoints evaluations/v1.0/)
  getEiaAllCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}evaluations/v1.0/collaborators?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getEiaMyN1(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}evaluations/v1.0/collaborators/my-n1?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getEiaMyN2(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}evaluations/v1.0/collaborators/my-n2?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }
}
