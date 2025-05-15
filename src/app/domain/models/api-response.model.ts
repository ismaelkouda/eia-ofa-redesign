export interface ApiResponse<T = any> {
  error: boolean;
  statusCode: number;
  message: string;
  data: T;
}
