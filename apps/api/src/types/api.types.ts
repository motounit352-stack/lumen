export interface ApiMeta {
  requestId: string;
  timestamp: string;
}

export interface ApiSuccessBody<T> {
  success: true;
  message: string;
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta: ApiMeta;
}

export type DatabaseStatus = 'disconnected' | 'connected' | 'connecting' | 'disconnecting';
