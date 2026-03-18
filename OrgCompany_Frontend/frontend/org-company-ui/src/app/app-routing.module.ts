import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'organizations',
    pathMatch: 'full'
  },
  {
    path: 'organizations',
    loadChildren: () =>
      import('./features/organizations/organization.module')
        .then(m => m.OrganizationModule)
  },
  {
    path: 'companies',
    loadChildren: () =>
      import('./features/companies/company.module')
        .then(m => m.CompanyModule)
  },
  {
    path: '**',
    redirectTo: 'organizations'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
