import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard.component';
import { NewRequestComponent } from './new-request/new-request.component';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { RequestListComponent } from './request-list/request-list.component';
import { EditProfileComponent } from '../profile/edit-profile/edit-profile.component';
import { DossierDetailComponent } from './dossier-detail/dossier-detail.component';
const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'new-request', component: NewRequestComponent },
  { path: 'request-list', component: RequestListComponent },
  {path: 'new-request/:id', component: NewRequestComponent},
  {path: 'dossier-detail/:id',component: DossierDetailComponent},
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
@NgModule({
  declarations: [
    DashboardComponent,
    NewRequestComponent,
    RequestListComponent,
    DossierDetailComponent,
      
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(routes)
  ]

})
export class MerchantModule { }
