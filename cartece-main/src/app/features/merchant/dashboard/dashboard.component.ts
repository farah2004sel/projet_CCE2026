import { Component, OnInit } from '@angular/core';
import { RequestService } from 'src/app/core/services/request.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Request } from 'src/app/core/models/request.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {

  requests: Request[] = [];
  profileData: any;
  commercantStatus: 'ACTIVE' | 'INACTIVE' | null = null;
  loading = true;
  private statusLoaded = false;

  totalRequests = 0;
  validatedRequests = 0;
  pendingRequests = 0;
  rejectedRequests = 0;
  reviewRequests = 0;

  recentActivities: { icon: string; color: string; title: string; time: string }[] = [];

  constructor(
    private requestService: RequestService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.profileData$.subscribe((profile: any) => {
      this.profileData = profile;
      // userId est présent uniquement sur les profils commerçants (pas admin)
      const userId = profile?.userId || profile?.id;
      if (userId && !this.statusLoaded) {
        this.statusLoaded = true;
        this.loadRequests(userId);
        this.loadCommerçantStatus(userId);
      } else if (!userId) {
        this.loading = false;
      }
    });
  }

  get isAccountActive(): boolean {
    return this.commercantStatus === 'ACTIVE' || this.commercantStatus === null;
  }

  get carteRequest(): Request | null {
    return this.requests.find(r => r.status === 'Validé' && r.pdfPath) || null;
  }

  get carteStatut(): 'non-soumise' | 'en-cours' | 'carte-prete' | 'rejetee' {
    if (this.requests.length === 0) return 'non-soumise';
    if (this.carteRequest) return 'carte-prete';
    if (this.requests.some(r => r.status === 'Refusé')) return 'rejetee';
    return 'en-cours';
  }

  loadCommerçantStatus(userId: number): void {
    this.authService.getProfile(userId).subscribe({
      next: (res: any) => {
        this.commercantStatus = (res?.status || 'ACTIVE').toUpperCase();
      },
      error: () => {
        this.commercantStatus = 'ACTIVE';
      }
    });
  }

  loadRequests(userId: number): void {
    this.requestService.getAllRequests(userId).subscribe(data => {
      this.requests = data;
      this.totalRequests = data.length;
      this.validatedRequests = data.filter(r => r.status === 'Validé').length;
      this.pendingRequests = data.filter(r => r.status === 'Traitement' || r.status === 'En attente').length;
      this.rejectedRequests = data.filter(r => r.status === 'Refusé').length;
      this.reviewRequests = data.filter(r => r.status === 'Informations à vérifier').length;
      this.buildActivities(data);
      this.loading = false;
    });
  }

  private buildActivities(data: Request[]): void {
    const events: { icon: string; color: string; title: string; date: Date }[] = [];

    // Events from requests
    data.forEach(r => {
      const date = new Date(r.dateAdded);
      switch (r.status) {
        case 'Validé':
          events.push({ icon: 'bx-check-circle', color: 'success', title: `Demande ${r.reference} validée`, date });
          break;
        case 'Refusé':
          events.push({ icon: 'bx-x-circle', color: 'danger', title: `Demande ${r.reference} refusée`, date });
          break;
        case 'Informations à vérifier':
          events.push({ icon: 'bx-revision', color: 'warning', title: `Demande ${r.reference} à réviser`, date });
          break;
        case 'Traitement':
          events.push({ icon: 'bx-loader-circle', color: 'primary', title: `Demande ${r.reference} en traitement`, date });
          break;
        default:
          events.push({ icon: 'bx-file-blank', color: 'info', title: `Demande ${r.reference} soumise`, date });
      }
    });

    // Last login
    if (this.profileData?.userDateConnect) {
      events.push({
        icon: 'bx-log-in-circle',
        color: 'primary',
        title: 'Connexion au portail',
        date: new Date(this.profileData.userDateConnect)
      });
    }

    // Account verified
    if (this.profileData?.userConfirmedAt) {
      events.push({
        icon: 'bx-shield-check',
        color: 'success',
        title: 'Compte vérifié',
        date: new Date(this.profileData.userConfirmedAt)
      });
    }

    // Sort descending by date, keep latest 5
    events.sort((a, b) => b.date.getTime() - a.date.getTime());

    this.recentActivities = events.slice(0, 5).map(e => ({
      icon: e.icon,
      color: e.color,
      title: e.title,
      time: this.formatTimeAgo(e.date)
    }));
  }

  private formatTimeAgo(date: Date): string {
    const now = new Date();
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

  downloadCarte(): void {
    if (!this.carteRequest) return;
    this.requestService.downloadCarte(this.carteRequest.id).subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'carte-commercant-' + this.carteRequest!.numeroCarte + '.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
