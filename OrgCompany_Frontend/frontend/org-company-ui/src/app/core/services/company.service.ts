import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, PagedResult,
  Company, CreateCompanyDto, UpdateCompanyDto,
  CompanySearchParams
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly base = `${environment.apiUrl}/companies`;

  constructor(private http: HttpClient) {}

  getById(id: number): Observable<Company> {
    return this.http.get<ApiResponse<Company>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  search(params: CompanySearchParams): Observable<PagedResult<Company>> {
    let httpParams = new HttpParams();
    if (params.organizationId) httpParams = httpParams.set('organizationId', params.organizationId.toString());
    if (params.name)           httpParams = httpParams.set('name', params.name);
    if (params.code)           httpParams = httpParams.set('code', params.code);
    if (params.country)        httpParams = httpParams.set('country', params.country);
    if (params.page)           httpParams = httpParams.set('page', params.page.toString());
    if (params.pageSize)       httpParams = httpParams.set('pageSize', params.pageSize.toString());
    if (params.sortColumn)     httpParams = httpParams.set('sortColumn', params.sortColumn);
    if (params.ascending !== undefined)
                               httpParams = httpParams.set('ascending', params.ascending.toString());

    return this.http.get<ApiResponse<PagedResult<Company>>>(`${this.base}/search`, { params: httpParams })
      .pipe(map(r => r.data));
  }

  create(dto: CreateCompanyDto): Observable<Company> {
    return this.http.post<ApiResponse<Company>>(this.base, dto)
      .pipe(map(r => r.data));
  }

  update(id: number, dto: UpdateCompanyDto): Observable<Company> {
    return this.http.put<ApiResponse<Company>>(`${this.base}/${id}`, dto)
      .pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<boolean>>(`${this.base}/${id}`)
      .pipe(map(() => void 0));
  }
}
