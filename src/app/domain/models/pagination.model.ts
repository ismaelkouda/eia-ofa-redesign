export interface PaginatedResponse<T> {
  total: number;
  count: number;
  perPage: number;
  currentPage: number;
  lastPage: number;
  data: T[];
}
