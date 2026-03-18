import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OrganizationListComponent } from './pages/organization-list/organization-list.component';
import { OrganizationFormComponent } from './pages/organization-form/organization-form.component';

const routes: Routes = [
  { path: '',        component: OrganizationListComponent },
  { path: 'new',     component: OrganizationFormComponent },
  { path: 'edit/:id', component: OrganizationFormComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrganizationRoutingModule {}
