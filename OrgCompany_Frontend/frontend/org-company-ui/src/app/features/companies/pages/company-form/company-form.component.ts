import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { startWith } from 'rxjs/operators';

import { CompanyService } from '../../../../core/services/company.service';
import { OrganizationService } from '../../../../core/services/organization.service';
import { CountryService } from '../../../../core/services/country.service';
import { Organization } from '../../../../core/models/models';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-company-form',
  templateUrl: './company-form.component.html',
  styleUrls: ['./company-form.component.scss']
})
export class CompanyFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  companyId: number | null = null;
  isLoading = false;
  isSaving = false;
  isFetchingOrgDetails = false;

  organizations: Organization[] = [];
  filteredOrganizations: Organization[] = [];
  filteredCountries: string[] = [];

  get selectedOrganizationId(): number | null {
    return this.form.get('organizationId')?.value || null;
  }

  get hasAnyDetailsFilled(): boolean {
    const { country, phone, fullAddress } = this.form.value;
    return !!(country || phone || fullAddress);
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private companyService: CompanyService,
    private orgService: OrganizationService,
    private countryService: CountryService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.form = this.fb.group({
      organizationId: ['',  Validators.required],
      orgSearch:      [''],
      name:           ['', [Validators.required, Validators.maxLength(200)]],
      code:           ['', [Validators.required, Validators.maxLength(50)]],
      country:        ['', Validators.required],
      phone:          ['', [Validators.required, Validators.maxLength(50)]],
      fullAddress:    ['', [Validators.required, Validators.maxLength(500)]],
      creationDate:   [''],
      updatingDate:   ['']
    });
  }

  ngOnInit(): void {
    this.filteredCountries = this.countryService.countries;

    // Load organizations for dropdown
    this.orgService.getAll().subscribe(orgs => {
      this.organizations = orgs;
      this.filteredOrganizations = orgs;
    });

    // Filter organizations in dropdown
    this.form.get('orgSearch')!.valueChanges
      .pipe(startWith(''))
      .subscribe(val => {
        this.filteredOrganizations = val
          ? this.organizations.filter(o =>
              o.name.toLowerCase().includes(val.toLowerCase()) ||
              o.code.toLowerCase().includes(val.toLowerCase()))
          : this.organizations;
      });

    // Filter countries
    this.form.get('country')!.valueChanges
      .pipe(startWith(''))
      .subscribe(val => {
        this.filteredCountries = val
          ? this.countryService.filter(val)
          : this.countryService.countries;
      });

    // Disable audit fields
    this.form.get('creationDate')!.disable();
    this.form.get('updatingDate')!.disable();

    // Check edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.companyId = +id;
      this.loadCompany(this.companyId);
    }
  }

  private loadCompany(id: number): void {
    this.isLoading = true;
    this.companyService.getById(id).subscribe({
      next: company => {
        this.form.patchValue({
          organizationId: company.organizationId,
          name:        company.name,
          code:        company.code,
          country:     company.country,
          phone:       company.phone,
          fullAddress: company.fullAddress,
          creationDate: company.creationDate
            ? new Date(company.creationDate).toLocaleString() : '',
          updatingDate: company.updatingDate
            ? new Date(company.updatingDate).toLocaleString() : ''
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.router.navigate(['/companies']);
      }
    });
  }

  onGetOrganizationDetails(): void {
    const orgId = this.selectedOrganizationId;
    if (!orgId) return;

    const proceed = () => {
      this.isFetchingOrgDetails = true;
      this.orgService.getById(orgId).subscribe({
        next: org => {
          this.form.patchValue({
            country:     org.country,
            phone:       org.phone,
            fullAddress: org.fullAddress
          });
          this.isFetchingOrgDetails = false;
          this.snackBar.open('Organization details filled successfully.', 'Close', {
            duration: 3000, panelClass: ['snack-success'],
            horizontalPosition: 'right', verticalPosition: 'top'
          });
        },
        error: () => { this.isFetchingOrgDetails = false; }
      });
    };

    if (this.hasAnyDetailsFilled) {
      const ref = this.dialog.open(ConfirmDialogComponent, {
        width: '480px',
        data: {
          title: 'Override Company Details',
          message: 'The system will override all company details according to the predefined information on the organization level. Are you sure you want to continue?',
          confirmLabel: 'Fill Organization Details',
          cancelLabel:  'Cancel',
          confirmColor: 'primary'
        }
      });
      ref.afterClosed().subscribe(confirmed => { if (confirmed) proceed(); });
    } else {
      proceed();
    }
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const v = this.form.value;

    const call$ = this.isEditMode && this.companyId
      ? this.companyService.update(this.companyId, {
          id: this.companyId,
          organizationId: v.organizationId,
          name: v.name, code: v.code,
          country: v.country, phone: v.phone, fullAddress: v.fullAddress
        })
      : this.companyService.create({
          organizationId: v.organizationId,
          name: v.name, code: v.code,
          country: v.country, phone: v.phone, fullAddress: v.fullAddress
        });

    call$.subscribe({
      next: () => {
        this.isSaving = false;
        this.snackBar.open('Company saved successfully.', 'Close', {
          duration: 3000, panelClass: ['snack-success'],
          horizontalPosition: 'right', verticalPosition: 'top'
        });
        this.router.navigate(['/companies']);
      },
      error: () => { this.isSaving = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/companies']);
  }

  getError(field: string): string {
    const ctrl = this.form.get(field);
    if (!ctrl?.errors || !ctrl.touched) return '';
    if (ctrl.errors['required'])  return 'This field is required.';
    if (ctrl.errors['maxlength']) return `Maximum ${ctrl.errors['maxlength'].requiredLength} characters.`;
    return '';
  }
}
