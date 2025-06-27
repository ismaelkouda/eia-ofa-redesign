export interface HeadingEvaluation {
  id: number;
  name: string;
  value: number;
  description?: string;
}

export interface HeadingEvaluationResponse {
  data: HeadingEvaluation[];
} 