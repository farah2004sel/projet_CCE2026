import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/core/services/user.service';
import { CommercantService } from 'src/app/core/services/commercant.service';
import { RequestService } from 'src/app/core/services/request.service';
import { Request } from 'src/app/core/models/request.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  isSidebarOpen = true;

  totalUsers = 0;
  totalCommercants = 0;
  demandesEnAttente = 0;
  demandesEnCours = 0;
  demandesValidees = 0;
  demandesRefusees = 0;

  recentDemandes: Request[] = [];
  recentActivities: { icon: string; color: string; title: string; time: string }[] = [];

  constructor(
    private userService: UserService,
    private commercantService: CommercantService,
    private requestService: RequestService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadDemandes();
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  loadStats(): void {
    this.userService.findAll().subscribe(
      (users: any) => { this.totalUsers = users.length; },
      (err: any) => console.error('Erreur users', err)
    );
    this.commercantService.findAll().subscribe(
      (commercants: any) => { this.totalCommercants = commercants.length; },
      (err: any) => console.error('Erreur commercants', err)
    );
  }

  loadDemandes(): void {
    this.requestService.getAllAdminRequests().subscribe((demandes: Request[]) => {
      const sorted = [...demandes].sort((a, b) =>
        new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
      );

      this.demandesEnAttente = demandes.filter(d => d.status === 'En attente').length;
      this.demandesEnCours   = demandes.filter(d => d.status === 'Traitement' || d.status === 'Informations à vérifier').length;
      this.demandesValidees  = demandes.filter(d => d.status === 'Validé').length;
      this.demandesRefusees  = demandes.filter(d => d.status === 'Refusé').length;

      this.recentDemandes = sorted.slice(0, 6);
      this.recentActivities = sorted.slice(0, 7).map(d => this.toActivity(d));
    });
  }

  private toActivity(d: Request): { icon: string; color: string; title: string; time: string } {
    const time = this.formatTimeAgo(d.dateAdded);
    switch (d.status) {
      case 'Validé':
        return { icon: 'bx-check-circle', color: 'success', title: `Dossier ${d.reference} validé`, time };
      case 'Refusé':
        return { icon: 'bx-x-circle', color: 'danger', title: `Dossier ${d.reference} refusé`, time };
      case 'Informations à vérifier':
        return { icon: 'bx-revision', color: 'warning', title: `Dossier ${d.reference} à réviser`, time };
      default:
        return { icon: 'bx-file-blank', color: 'info', title: `Nouveau dossier soumis — ${d.reference}`, time };
    }
  }

  private formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays === 1) return 'Hier';
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Validé': return 'approved';
      case 'Refusé': return 'rejected';
      case 'Informations à vérifier': return 'review';
      default: return 'pending';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Validé': return 'Validé';
      case 'Refusé': return 'Refusé';
      case 'Traitement': return 'En cours';
      case 'En attente': return 'En attente';
      case 'Informations à vérifier': return 'À réviser';
      default: return status;
    }
  }

  getInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map((w: string) => w[0]).join('').substring(0, 2).toUpperCase();
  }
}
