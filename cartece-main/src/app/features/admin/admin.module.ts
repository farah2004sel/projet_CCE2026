import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms'; 
import { RouterModule, Routes } from '@angular/router';

 import { DashboardComponent } from './dashboard/dashboard.component';
import { UsersComponent } from './users/users.component';
import { CommercantsComponent } from './commercants/commercants.component';
import { ConteneuradminComponent } from '../../widgets/conteneuradmin/conteneuradmin.component';
import { GestionDemandesComponent } from './gestion-demandes/gestion-demandes.component';
import { ReferentielUniqueComponent } from './referentiel-unique/referentiel-unique.component';
  import { roleGuard } from 'src/app/core/guards/role.guard';
import { DetailDemandeComponent } from './detail-demande/detail-demande.component';

const routes: Routes = [
  {
    path: '',
    component: ConteneuradminComponent,
    canActivate: [roleGuard],
    data: { role: 'ADMIN' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'users', component: UsersComponent },
      { path: 'commercants', component: CommercantsComponent },
      { path: 'demandes', component: GestionDemandesComponent },
       { path: 'referentiel-unique', component: ReferentielUniqueComponent },
       { path: 'demandes/:id', component: DetailDemandeComponent },
      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

@NgModule({
  declarations: [
    DashboardComponent,
    UsersComponent,
    CommercantsComponent,
    ConteneuradminComponent,
    GestionDemandesComponent,
    ReferentielUniqueComponent,
    DetailDemandeComponent,
 
  ],
  imports: [
    CommonModule, 
    FormsModule,  
    RouterModule.forChild(routes)
  ]
})
export class AdminModule { }