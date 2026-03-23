import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/core/services/user.service';
import { CommercantService } from 'src/app/core/services/commercant.service';
 import { of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  isSidebarOpen = true;

  totalUsers = 0;
  totalCommercants = 0;
  demandesActives = 0;
  dossiersRejetes = 0;

  dummyDemandes: any[] = [];
  dummyActivities: any[] = [];

  constructor(
    private userService: UserService,
    private commercantService: CommercantService
   ) {}

  ngOnInit(): void {
    this.loadStats();

     this.dummyDemandes = [
      { initials: 'JD', name: 'Jean Dupont', id: '#C2234', region: 'Tunis', date: '12 Fév 2026', status: 'PENDING' },
      { initials: 'AK', name: 'Ali Kasraoui', id: '#C2245', region: 'Sousse', date: '10 Fév 2026', status: 'APPROVED' }
    ];

    this.dummyActivities = [
      { color: 'bg-brand', title: 'Nouveau commerçant inscrit', time: 'Il y a 2 minutes - Jean Dupont' },
      { color: 'bg-info', title: 'Mise à jour du rôle "Agent"', time: 'Il y a 1 heure - Par Admin central' },
      { color: 'bg-success', title: 'Dossier #C2245 approuvé', time: 'Aujourd\'hui, 09:30' }
    ];
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  loadStats() {
     this.userService.findAll().subscribe((users: any) => {
      this.totalUsers = users.length;
    }, (err: any) => console.error('Erreur users', err));

     this.commercantService.findAll().subscribe((commercants: any) => {
      this.totalCommercants = commercants.length;
    }, (err: any) => console.error('Erreur commercants', err));

}

}