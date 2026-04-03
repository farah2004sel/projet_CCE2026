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

  constructor(
    private requestService: RequestService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.profileData$.subscribe((profile: any) => {
      this.profileData = profile;
      // userId est présent uniquement sur les profils commerçants (pas admin)
      const userId = profile?.userId;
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
      this.loading = false;
    });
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
