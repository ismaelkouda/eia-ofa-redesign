export interface Result<T = any> {
    error: boolean;
    data?: T;
    message?: string;
  }
  