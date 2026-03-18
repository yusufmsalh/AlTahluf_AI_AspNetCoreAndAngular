import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, PagedResult,
  Organization, CreateOrganizationDto, UpdateOrganizationDto,
  OrganizationSearchParams
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class OrganizationService {
  private readonly base = `${environment.apiUrl}/organizations`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Organization[]> {
    return this.http.get<ApiResponse<Organization[]>>(this.base)
      .pipe(map(r => r.data));
  }

  getById(id: number): Observable<Organization> {
    return this.http.get<ApiResponse<Organization>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  search(params: OrganizationSearchParams): Observable<PagedResult<Organization>> {
    let httpParams = new HttpParams();
    if (params.name)        httpParams = httpParams.set('name', params.name);
    if (params.code)        httpParams = httpParams.set('code', params.code);
    if (params.country)     httpParams = httpParams.set('country', params.country);
    if (params.page)        httpParams = httpParams.set('page', params.page.toString());
    if (params.pageSize)    httpParams = httpParams.set('pageSize', params.pageSize.toString());
    if (params.sortColumn)  httpParams = httpParams.set('sortColumn', params.sortColumn);
    if (params.ascending !== undefined)
                            httpParams = httpParams.set('ascending', params.ascending.toString());

    return this.http.get<ApiResponse<PagedResult<Organization>>>(`${this.base}/search`, { params: httpParams })
      .pipe(map(r => r.data));
  }

  create(dto: CreateOrganizationDto): Observable<Organization> {
    return this.http.post<ApiResponse<Organization>>(this.base, dto)
      .pipe(map(r => r.data));
  }

  update(id: number, dto: UpdateOrganizationDto): Observable<Organization> {
    return this.http.put<ApiResponse<Organization>>(`${this.base}/${id}`, dto)
      .pipe(map(r => r.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<boolean>>(`${this.base}/${id}`)
      .pipe(map(() => void 0));
  }
}
