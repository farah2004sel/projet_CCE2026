import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { RequestService } from 'src/app/core/services/request.service';
import { Request } from 'src/app/core/models/request.model';

@Component({
  selector: 'app-gestion-demandes',
  templateUrl: './gestion-demandes.component.html',
  styleUrls: ['./gestion-demandes.component.css']
})
export class GestionDemandesComponent implements OnInit {

  requests: Request[] = [];
  filteredRequests: Request[] = [];
  selectedStatus = '';
  successMessage: string = '';
  errorMessage: string = '';
  loading: boolean = false;

  // Modal state
  showModal = false;
  actionType: 'accept' | 'reject' | 'review' = 'accept';
  selectedRequest: Request | null = null;
  avisText = '';
  refusReason = '';
  dateValidite = '';
  dateEmission = new Date().toISOString().split('T')[0];
  actionLoading = false;

  constructor(
    private requestService: RequestService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  private showSuccess(msg: string) {
    this.successMessage = msg;
    this.errorMessage = '';
    setTimeout(() => this.successMessage = '', 5000);
  }

  private showError(msg: string) {
    this.errorMessage = msg;
    this.successMessage = '';
    setTimeout(() => this.errorMessage = '', 5000);
  }

  loadRequests(): void {
    this.loading = true;
    this.requestService.getAllAdminRequests().subscribe({
      next: (data: Request[]) => {
        this.requests = data;
        this.filterRequests();
        this.loading = false;
      },
      error: () => {
        this.showError("Impossible de charger les demandes.");
        this.loading = false;
      }
    });
  }

  filterRequests(): void {
    if (!this.selectedStatus) {
      this.filteredRequests = [...this.requests];
      return;
    }
    this.filteredRequests = this.requests.filter(r => r.status === this.selectedStatus);
  }

  viewRequest(req: Request): void {
    this.router.navigate(['/admin/demandes', req.id]);
  }

  setProcessing(req: Request): void {
    this.requestService.updateStatus(req.id, 'Traitement').subscribe({
      next: () => {
        req.status = 'Traitement';
        this.showSuccess(`La demande ${req.reference} est maintenant en cours de traitement.`);
      },
      error: () => this.showError('Erreur lors de la mise en traitement.')
    });
  }

  openModal(req: Request, action: 'accept' | 'reject' | 'review'): void {
    this.selectedRequest = req;
    this.actionType = action;
    this.avisText = req.comiteAvis || '';
    this.refusReason = '';
    this.dateValidite = '';
    this.dateEmission = new Date().toISOString().split('T')[0];
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedRequest = null;
    this.avisText = '';
    this.refusReason = '';
  }

  get modalTitle(): string {
    if (this.actionType === 'accept') return 'Accepter la demande';
    if (this.actionType === 'reject') return 'Refuser la demande';
    return 'Informations à vérifier';
  }

  get modalBtnClass(): string {
    if (this.actionType === 'accept') return 'btn-success';
    if (this.actionType === 'reject') return 'btn-danger';
    return 'btn-warning';
  }

  get modalBtnLabel(): string {
    if (this.actionType === 'accept') return 'Confirmer l\'acceptation';
    if (this.actionType === 'reject') return 'Confirmer le refus';
    return 'Envoyer pour révision';
  }

  confirmAction(): void {
    if (!this.selectedRequest) return;
    const req = this.selectedRequest;

    if (this.actionType === 'reject' && !this.refusReason.trim()) {
      this.showError('Le motif du refus est obligatoire.');
      return;
    }

    this.actionLoading = true;

    const saveAvis$ = this.avisText.trim()
      ? this.requestService.saveComiteAvis(req.id, this.avisText.trim())
      : null;

    const doSave = (callback: () => void) => {
      if (saveAvis$) {
        saveAvis$.subscribe({ next: callback, error: callback });
      } else {
        callback();
      }
    };

    doSave(() => {
      if (this.actionType === 'accept') {
        if (!this.dateValidite) {
          this.showError('La date de validité est obligatoire.');
          this.actionLoading = false;
          return;
        }
        this.requestService.updateStatus(req.id, 'Validé', {
          dateValidite: this.dateValidite,
          dateEmission: this.dateEmission
        }).subscribe({
          next: (updated: any) => {
            req.status = 'Validé';
            req.comiteAvis = this.avisText;
            req.dateValidite = updated?.dateValidite;
            req.dateEmission = updated?.dateEmission;
            req.numeroCarte = updated?.numeroCarte;
            req.pdfPath = updated?.pdfPath;
            this.showSuccess(`La demande ${req.reference} a été validée. Carte générée.`);
            this.closeModal();
            this.actionLoading = false;
          },
          error: () => {
            this.showError(`Erreur lors de la validation.`);
            this.actionLoading = false;
          }
        });

      } else if (this.actionType === 'reject') {
        this.requestService.rejectRequest(req.id, this.refusReason.trim()).subscribe({
          next: () => {
            req.status = 'Refusé';
            req.comiteAvis = this.avisText;
            this.showSuccess(`La demande ${req.reference} a été refusée.`);
            this.closeModal();
            this.actionLoading = false;
          },
          error: () => {
            this.showError(`Erreur lors du refus.`);
            this.actionLoading = false;
          }
        });

      } else if (this.actionType === 'review') {
        this.requestService.sendForReview(req.id).subscribe({
          next: () => {
            req.status = 'Informations à vérifier';
            req.comiteAvis = this.avisText;
            this.showSuccess(`La demande ${req.reference} est en attente de révision.`);
            this.closeModal();
            this.actionLoading = false;
          },
          error: () => {
            this.showError(`Erreur lors de l'envoi en révision.`);
            this.actionLoading = false;
          }
        });
      }
    });
  }
}
