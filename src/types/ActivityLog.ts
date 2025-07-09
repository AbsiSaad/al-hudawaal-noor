export interface ActivityLog {
  id: string;
  user_id: string;
  action_type: ActionType;
  resource_type: ResourceType;
  resource_id?: string;
  details: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export enum ActionType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  VIEW = 'view',
  EXPORT = 'export',
  IMPORT = 'import',
  LOGIN = 'login',
  LOGOUT = 'logout',
  SEARCH = 'search',
  FILTER = 'filter'
}

export enum ResourceType {
  TAPE = 'tape',
  USER = 'user',
  SYSTEM = 'system',
  EXPORT = 'export',
  IMPORT = 'import',
  SEARCH = 'search'
}

export interface ActivityLogCreate {
  action_type: ActionType;
  resource_type: ResourceType;
  resource_id?: string;
  details?: Record<string, any>;
}

export interface ActivityLogFilters {
  action_type?: ActionType;
  resource_type?: ResourceType;
  date_from?: string;
  date_to?: string;
  search?: string;
}