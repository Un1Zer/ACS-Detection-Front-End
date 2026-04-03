/** Universal response envelope from ACS backend */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  request_id: string;
  timestamp: string;
}

/** Paginated list wrapper */
export interface PaginatedData<T> {
  items: T[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
  };
}
