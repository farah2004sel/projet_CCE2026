import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard.component';
import { RouterModule, Routes } from '@angular/router';
import { UsersComponent } from './users/users.component';
import { CommercantsComponent } from './commercants/commercants.component';
import { ConteneuradminComponent } from './conteneuradmin/conteneuradmin.component';
import { GestionDemandesComponent } from './gestion-demandes/gestion-demandes.component';
 import { ReferenceUniqueComponent } from './reference-unique/reference-unique.component';
import { roleGuard } from 'src/app/core/guards/role.guard';
import { FormsModule } from '@angular/forms';
const routes: Routes = [
 
    {
        path: '',
        component: ConteneuradminComponent,
        canActivate: [roleGuard],        
        data: { role: 'ADMIN' },  
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', component: DashboardComponent },
            { path:'users', component:UsersComponent },
            { path:'commercants', component:CommercantsComponent },
            { path: 'demandes', component: GestionDemandesComponent},
              { path: 'reference-unique', component: ReferenceUniqueComponent }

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
         ReferenceUniqueComponent
    ],
    imports: [
        CommonModule,
        RouterModule.forChild(routes),
        FormsModule
    ]
})
export class AdminModule { }
