export const ApiVariationsEndpoints = {
  GET_ALL_STRATEGIC_AXIS: 'campaign-and-base-settings/v1.0/strategic-axis/select-field',
  GET_ALL: 'goal-setting/v1.0/objectives/sir-annual',
  GET_MY_DIRECTION: 'goal-setting/v1.0/objectives/my-direction',
  GET_MY_STRUCTURE: 'goal-setting/v1.0/objectives/my-structure',
  GET_MY_API: 'goal-setting/v1.0/objectives/my-api',
  FIND_ONE: 'goal-setting/v1.0/objectives/{code}',
  ENABLE: 'goal-setting/v1.0/objectives/{code}/enable',
  DISABLE: 'goal-setting/v1.0/objectives/{code}/disable',
  STORE: 'goal-setting/v1.0/objectives/store',
  UPDATE: 'goal-setting/v1.0/objectives/{code}/update',
  GET_ALL_N1: 'goal-setting/v1.0/collaborators/my-n1',
  GET_ALL_N2: 'goal-setting/v1.0/collaborators/my-n2',
  GET_ALL_COLLABORATORS: 'goal-setting/v1.0/collaborators',
  SCHEDULE_API: 'goal-setting/v1.0/individual-perfs-agree/plan',
  GET_MY_OBJECTIVES: 'goal-setting/v1.0/objectives/my-objectives',
  FIX_OBJECTIVE: 'goal-setting/v1.0/objectives/fix/{code}',
  STORE_OBJECTIVE: 'goal-setting/v1.0/objectives/store',
  UPDATE_OBJECTIVE: 'goal-setting/v1.0/objectives/{code}/update',
  FIX_ALL_OBJECTIVES: 'goal-setting/v1.0/individual-perfs-agree/fix',
  GET_MY_PARENTS_OBJECTIVES: 'goal-setting/v1.0/objectives/my-parents-objectives',
  BULK_REVIEW_OBJECTIVES: 'goal-setting/v1.0/individual-perfs-agree/review',
  BULK_ACCEPT_OBJECTIVES: 'goal-setting/v1.0/individual-perfs-agree/accept',
  BULK_VALIDATE_OBJECTIVES: 'goal-setting/v1.0/individual-perfs-agree/validate',
  BULK_APPROVE_OBJECTIVES: 'goal-setting/v1.0/individual-perfs-agree/approve',
  ACCEPT_OBJECTIVE: 'goal-setting/v1.0/objectives/accept/{code}',
  VALIDATE_OBJECTIVE: 'goal-setting/v1.0/objectives/validate/{code}',
  APPROVE_OBJECTIVE: 'goal-setting/v1.0/objectives/approve/{code}',
  REVIEW_OBJECTIVE: 'goal-setting/v1.0/objectives/review/{code}',
  MY_API_STATUS: 'goal-setting/v1.0/individual-perfs-agree/my-api-status',
  
  // EIA Endpoints
  GET_EIA_N1: 'evaluations/v1.0/collaborators/my-n1',
  GET_EIA_N2: 'evaluations/v1.0/collaborators/my-n2',
  GET_EIA_ALL_COLLABORATORS: 'evaluations/v1.0/collaborators',
  GET_MY_EIA: 'evaluations/v1.0/individual-annual-eval/my-eia',
  GET_EVALUATION_SHEET: 'evaluations/v1.0/individual-annual-eval/evaluation-sheet/{employeeId}/{typeSheet}',
  GET_EVALUATION_SHEET_BY_TYPE: 'evaluations/v1.0/individual-annual-eval/evaluation-sheet/{employeeId}/{typeSheet}/get-evaluation-sheet-by-type',
  SAVE_EVALUATION_SHEET: 'evaluations/v1.0/individual-annual-eval/evaluation-sheet/save',
  SUBMIT_EVALUATION: 'evaluations/v1.0/individual-annual-eval/submit',
  COMPLETE_EVALUATION: 'evaluations/v1.0/individual-annual-eval/complete',
  ACCEPT_EVALUATION: 'evaluations/v1.0/individual-annual-eval/accept',
  VALIDATE_EVALUATION: 'evaluations/v1.0/individual-annual-eval/validate',
  APPROVE_EVALUATION: 'evaluations/v1.0/individual-annual-eval/approve',
  GLOBAL_SYNTHESE: 'evaluations/v1.0/individual-annual-eval/{employeeId}/{typeSheet}/global-synthese',
  SCHEDULE_EIA: 'evaluations/v1.0/individual-annual-eval/plan',
  
  // API Campaign Endpoints (Halfway & Final)
  GET_API_N1: 'goal-setting/v1.0/ipa-evaluations/collaborators/my-n1',
  GET_API_N2: 'goal-setting/v1.0/ipa-evaluations/collaborators/my-n2',
  GET_API_ALL_COLLABORATORS: 'goal-setting/v1.0/ipa-evaluations/collaborators',
  
  // Reassignment Endpoints
  GET_MY_STRUCTURE_COLLABORATORS: 'evaluations/v1.0/collaborators/my-structure-collaborators',
  HIERARCHICAL_ATTACHMENT: 'evaluations/v1.0/collaborators/hierarchical-attachment',
  
  // Training Endpoints
  GET_TRAINING_DEMANDS_SKILLS_TO_DEVELOP: 'evaluations/v1.0/trainings/demands/skills-to-develop/{eiaNumber}/{typeSheet}'
};
