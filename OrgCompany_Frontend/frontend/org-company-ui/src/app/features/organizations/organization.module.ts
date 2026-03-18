import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { OrganizationRoutingModule } from './organization-routing.module';
import { OrganizationListComponent } from './pages/organization-list/organization-list.component';
import { OrganizationFormComponent } from './pages/organization-form/organization-form.component';

@NgModule({
  declarations: [
    OrganizationListComponent,
    OrganizationFormComponent
  ],
  imports: [
    SharedModule,
    OrganizationRoutingModule
  ]
})
export class OrganizationModule {}
