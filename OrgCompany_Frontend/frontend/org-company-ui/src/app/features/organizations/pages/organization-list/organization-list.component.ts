import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';

import { OrganizationService } from '../../../../core/services/organization.service';
import { CountryService } from '../../../../core/services/country.service';
import { Organization, OrganizationSearchParams } from '../../../../core/models/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-organization-list',
  templateUrl: './organization-list.component.html',
  styleUrls: ['./organization-list.component.scss']
})
export class OrganizationListComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  searchForm: FormGroup;
  displayedColumns = ['code', 'name', 'phone', 'country', 'creationDate', 'actions'];

  dataSource: Organization[] = [];
  totalCount = 0;
  pageSize = 10;
  pageIndex = 0;
  sortColumn = 'name';
  ascending = true;
  isLoading = false;
  hasSearched = false;

  filteredCountries: string[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private orgService: OrganizationService,
    private countryService: CountryService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.searchForm = this.fb.group({
      name: [''],
      code: [''],
      country: ['']
    });
  }

  ngOnInit(): void {
    this.filteredCountries = this.countryService.countries;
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

  onSearch(): void {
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
    this.router.navigate(['/organizations/new']);
  }

  onEdit(org: Organization): void {
    this.router.navigate(['/organizations/edit', org.id]);
  }

  onDelete(org: Organization): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Delete Organization',
        message: `Are you sure you want to delete "${org.name}"? This action cannot be undone.`,
        confirmLabel: 'Delete',
        confirmColor: 'warn'
      }
    });

    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.orgService.delete(org.id).subscribe({
        next: () => {
          this.snackBar.open('Organization deleted successfully.', 'Close', {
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
    const params: OrganizationSearchParams = {
      name: v.name?.trim() || undefined,
      code: v.code?.trim() || undefined,
      country: v.country || undefined,
      page: this.pageIndex + 1,
      pageSize: this.pageSize,
      sortColumn: this.sortColumn,
      ascending: this.ascending
    };

    this.orgService.search(params).subscribe({
      next: result => {
        this.dataSource = result.items;
        this.totalCount = result.totalCount;
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; }
    });
  }
}
