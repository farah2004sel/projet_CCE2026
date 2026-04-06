import { Component, OnInit } from '@angular/core';
import { Request } from 'src/app/core/models/request.model';
import { RequestService } from 'src/app/core/services/request.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-request-list',
  templateUrl: './request-list.component.html',
  styleUrls: ['./request-list.component.css']
})
export class RequestListComponent implements OnInit {

  requests: Request[] = [];
  currentUserId!: number;

  constructor(
    private requestService: RequestService,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.profileData$.subscribe((profile: any) => {
      const userRole = profile?.role?.roleName || profile?.roleName;
      const resolvedId = profile?.userId || (userRole !== 'ADMIN' ? profile?.id : null);
      if (profile && resolvedId) {
        this.currentUserId = resolvedId;
        this.loadRequests(this.currentUserId);
      }
    });
  }

   loadRequests(userId: number): void {
    this.requestService.getAllRequests(userId).subscribe({
      next: (data: Request[]) => {
        this.requests = data;
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Erreur lors du chargement des demandes');
      }
    });
  }

   viewDetails(req: Request) {
    this.router.navigate(['/commercant/dossier-detail', req.id], {
      queryParams: { mode: 'view' } 
    });
  }

   editRequest(req: Request) {
    if (req.status === 'En attente') {
      this.router.navigate(['/commercant/new-request', req.id], {
        queryParams: { mode: 'edit' } 
      });
    } else {
      this.toastr.warning('Impossible de modifier une demande déjà validée ou refusée');
    }
  }

   cancelRequest(req: Request) {

    if (req.status !== 'En attente') {
      this.toastr.warning('Impossible d’annuler la demande après traitement');
      return;
    }

    if (!confirm('Voulez-vous vraiment annuler cette demande ?')) return;

    this.requestService.cancelRequest(req.id).subscribe({
      next: (res: any) => {

        let message = '';

        if (typeof res === 'string') {
          message = res;
        } else if (res && typeof res === 'object') {
          message = res.message || JSON.stringify(res);
        } else {
          message = 'Demande annulée avec succès';
        }

        this.toastr.success(message);

         const index = this.requests.findIndex(r => r.id === req.id);
        if (index !== -1) {
          this.requests[index].status = 'Annulée';
        }
      },
      error: (err: any) => {
        console.error(err);

        let message = 'Erreur serveur, réessayez plus tard';

        if (err.error) {
          if (typeof err.error === 'string') message = err.error;
          else if (err.error.message) message = err.error.message;
          else message = JSON.stringify(err.error);
        }

        this.toastr.error(message);
      }
    });
  }
}