export interface Career {
  id?: string;
  agentId?: string;
  questions?: CareerQuestion[];
  answers?: CareerAnswer[];
}

export interface CareerQuestion {
  questionId: string;
  question: string;
}

export interface CareerAnswer {
  questionId: string;
  response: string;
}

export interface CareerEvaluationPayload {
  eiaNumber: string;
  evaluationType: string;
  responses: CareerAnswer[];
}

export {}; 