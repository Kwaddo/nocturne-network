export interface ApiError {
  status?: number;
  body?: {
    code?: number;
    message?: string;
    [key: string]: unknown;
  };
  headers?: Headers;
  message?: string;
}
