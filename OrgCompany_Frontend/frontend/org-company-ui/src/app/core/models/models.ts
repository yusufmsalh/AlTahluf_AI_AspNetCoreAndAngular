// ── Generic API Response Envelope ────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  errors: string[] | null;
  timestamp: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ── Organization Models ────────────────────────────────────────────────────────
export interface Organization {
  id: number;
  name: string;
  code: string;
  country: string;
  phone: string;
  fullAddress: string;
  creationDate: string;
  updatingDate: string | null;
}

export interface CreateOrganizationDto {
  name: string;
  code: string;
  country: string;
  phone: string;
  fullAddress: string;
}

export interface UpdateOrganizationDto extends CreateOrganizationDto {
  id: number;
}

export interface OrganizationSearchParams {
  name?: string;
  code?: string;
  country?: string;
  page?: number;
  pageSize?: number;
  sortColumn?: string;
  ascending?: boolean;
}

// ── Company Models ─────────────────────────────────────────────────────────────
export interface Company {
  id: number;
  organizationId: number;
  organizationName: string;
  name: string;
  code: string;
  country: string;
  phone: string;
  fullAddress: string;
  creationDate: string;
  updatingDate: string | null;
}

export interface CreateCompanyDto {
  organizationId: number;
  name: string;
  code: string;
  country: string;
  phone: string;
  fullAddress: string;
}

export interface UpdateCompanyDto extends CreateCompanyDto {
  id: number;
}

export interface CompanySearchParams {
  organizationId?: number;
  name?: string;
  code?: string;
  country?: string;
  page?: number;
  pageSize?: number;
  sortColumn?: string;
  ascending?: boolean;
}
