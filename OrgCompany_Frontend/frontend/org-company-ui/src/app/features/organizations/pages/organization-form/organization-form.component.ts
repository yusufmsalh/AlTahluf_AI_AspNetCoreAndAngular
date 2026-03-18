import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { startWith } from 'rxjs/operators';

import { OrganizationService } from '../../../../core/services/organization.service';
import { CountryService } from '../../../../core/services/country.service';

@Component({
  selector: 'app-organization-form',
  templateUrl: './organization-form.component.html',
  styleUrls: ['./organization-form.component.scss']
})
export class OrganizationFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  organizationId: number | null = null;
  isLoading = false;
  isSaving = false;
  filteredCountries: string[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private orgService: OrganizationService,
    private countryService: CountryService,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      name:        ['', [Validators.required, Validators.maxLength(200)]],
      code:        ['', [Validators.required, Validators.maxLength(50)]],
      country:     ['', Validators.required],
      phone:       ['', [Validators.required, Validators.maxLength(50)]],
      fullAddress: ['', [Validators.required, Validators.maxLength(500)]],
      creationDate:['', []],
      updatingDate:['', []]
    });
  }

  ngOnInit(): void {
    // Country autocomplete
    this.filteredCountries = this.countryService.countries;
    this.form.get('country')!.valueChanges
      .pipe(startWith(''))
      .subscribe(val => {
        this.filteredCountries = val
          ? this.countryService.filter(val)
          : this.countryService.countries;
      });

    // Disable read-only fields
    this.form.get('creationDate')!.disable();
    this.form.get('updatingDate')!.disable();

    // Check edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.organizationId = +id;
      this.loadOrganization(this.organizationId);
    }
  }

  private loadOrganization(id: number): void {
    this.isLoading = true;
    this.orgService.getById(id).subscribe({
      next: org => {
        this.form.patchValue({
          name:        org.name,
          code:        org.code,
          country:     org.country,
          phone:       org.phone,
          fullAddress: org.fullAddress,
          creationDate: org.creationDate
            ? new Date(org.creationDate).toLocaleString() : '',
          updatingDate: org.updatingDate
            ? new Date(org.updatingDate).toLocaleString() : ''
        });
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.router.navigate(['/organizations']);
      }
    });
  }

  onSave(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const { name, code, country, phone, fullAddress } = this.form.value;

    const call$ = this.isEditMode && this.organizationId
      ? this.orgService.update(this.organizationId, { id: this.organizationId, name, code, country, phone, fullAddress })
      : this.orgService.create({ name, code, country, phone, fullAddress });

    call$.subscribe({
      next: () => {
        this.isSaving = false;
        this.snackBar.open('Organization saved successfully.', 'Close', {
          duration: 3000, panelClass: ['snack-success'],
          horizontalPosition: 'right', verticalPosition: 'top'
        });
        this.router.navigate(['/organizations']);
      },
      error: () => { this.isSaving = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/organizations']);
  }

  getError(field: string): string {
    const ctrl = this.form.get(field);
    if (!ctrl?.errors || !ctrl.touched) return '';
    if (ctrl.errors['required'])   return 'This field is required.';
    if (ctrl.errors['maxlength'])  return `Maximum ${ctrl.errors['maxlength'].requiredLength} characters allowed.`;
    return '';
  }
}
