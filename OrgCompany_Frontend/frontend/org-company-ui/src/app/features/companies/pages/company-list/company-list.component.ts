import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { startWith, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { CompanyService } from '../../../../core/services/company.service';
import { OrganizationService } from '../../../../core/services/organization.service';
import { CountryService } from '../../../../core/services/country.service';
import { Company, CompanySearchParams, Organization } from '../../../../core/models/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.component.html',
  styleUrls: ['./company-list.component.scss']
})
export class CompanyListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  searchForm: FormGroup;
  displayedColumns = ['organizationName', 'code', 'name', 'phone', 'country', 'creationDate', 'actions'];

  dataSource: Company[] = [];
  totalCount = 0;
  pageSize = 10;
  pageIndex = 0;
  sortColumn = 'name';
  ascending = true;
  isLoading = false;
  hasSearched = false;

  organizations: Organization[] = [];
  filteredOrganizations: Organization[] = [];
  filteredCountries: string[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private companyService: CompanyService,
    private orgService: OrganizationService,
    private countryService: CountryService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.searchForm = this.fb.group({
      organizationId: ['', Validators.required],
      orgSearch:      [''],
      name:           [''],
      code:           [''],
      country:        ['']
    });
  }

  ngOnInit(): void {
    this.filteredCountries = this.countryService.countries;

    this.orgService.getAll().subscribe(orgs => {
      this.organizations = orgs;
      this.filteredOrganizations = orgs;
    });

    this.searchForm.get('orgSearch')!.valueChanges
      .pipe(startWith(''), debounceTime(200), distinctUntilChanged())
      .subscribe(val => {
        this.filteredOrganizations = val
          ? this.organizations.filter(o =>
              o.name.toLowerCase().includes(val.toLowerCase()) ||
              o.code.toLowerCase().includes(val.toLowerCase()))
          : this.organizations;
      });

    this.searchForm.get('country')!.valueChanges
      .pipe(startWith(''), debounceTime(200), distinctUntilChanged())
      .subscribe(val => {
        this.filteredCountries = val
          ? this.countryService.filter(val)
          : this.countryService.countries;
      });
  }

  ngAfterViewInit(): void {
    this.sort.sortChange.subscribe((s: Sort) => {
      this.sortColumn = s.active;
      this.ascending = s.direction !== 'desc';
      this.pageIndex = 0;
      this.loadData();
    });
  }

  displayOrg(orgId: number | null): string {
    if (!orgId) return '';
    return this.organizations.find(o => o.id === orgId)?.name ?? '';
  }

  onSearch(): void {
    if (this.searchForm.get('organizationId')!.invalid) {
      this.searchForm.get('organizationId')!.markAsTouched();
      return;
    }
    this.pageIndex = 0;
    this.hasSearched = true;
    if (this.paginator) this.paginator.pageIndex = 0;
    this.loadData();
  }

  onReset(): void {
    this.searchForm.reset();
    this.dataSource = [];
    this.totalCount = 0;
    this.hasSearched = false;
    this.pageIndex = 0;
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadData();
  }

  onAddNew(): void {
    this.router.navigate(['/companies/new']);
  }

  onEdit(company: Company): void {
    this.router.navigate(['/companies/edit', company.id]);
  }

  onDelete(company: Company): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Delete Company',
        message: `Are you sure you want to delete "${company.name}"? This action cannot be undone.`,
        confirmLabel: 'Delete',
        confirmColor: 'warn'
      }
    });

    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.companyService.delete(company.id).subscribe({
        next: () => {
          this.snackBar.open('Company deleted successfully.', 'Close', {
            duration: 3000, panelClass: ['snack-success'],
            horizontalPosition: 'right', verticalPosition: 'top'
          });
          this.loadData();
        }
      });
    });
  }

  private loadData(): void {
    this.isLoading = true;
    const v = this.searchForm.value;
    const params: CompanySearchParams = {
      organizationId: v.organizationId || undefined,
      name:     v.name?.trim()    || undefined,
      code:     v.code?.trim()    || undefined,
      country:  v.country         || undefined,
      page:     this.pageIndex + 1,
      pageSize: this.pageSize,
      sortColumn: this.sortColumn,
      ascending:  this.ascending
    };

    this.companyService.search(params).subscribe({
      next: result => {
        this.dataSource = result.items;
        this.totalCount = result.totalCount;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }
}
