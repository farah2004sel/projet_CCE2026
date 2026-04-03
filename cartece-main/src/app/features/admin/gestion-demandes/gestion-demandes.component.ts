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
  loading: boolean = false; // Pour l'état de chargement professionnel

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
    setTimeout(() => this.successMessage = '', 5000); // Disparaît après 5s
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
        this.filterRequests(); // Applique le filtre actuel si rafraîchi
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
      this.filteredRequests = [...this.requests]; // Clone pour la sécurité
      return;
    }
    this.filteredRequests = this.requests.filter(
      r => r.status === this.selectedStatus
    );
  }

  viewRequest(req: Request): void {
    this.router.navigate(['/admin/demandes', req.id]);
  }

  approve(req: Request): void {
    if (!confirm(`Voulez-vous confirmer l'acceptation de la demande ${req.reference} ?`)) return;
  
    this.requestService.updateStatus(req.id, 'Validé').subscribe({
      next: () => {
        req.status = 'Validé';
        this.showSuccess(`La demande ${req.reference} a été validée avec succès.`);
      },
      error: () => {
        this.showError(`Erreur lors de la validation de la demande ${req.reference}.`);
      }
    });
  }
  
  reject(req: Request): void {
    const reason = prompt('Veuillez saisir le motif du refus :');
    if (!reason || reason.trim() === '') return;
  
    this.requestService.rejectRequest(req.id, reason).subscribe({
      next: () => {
        req.status = 'Refusé';
        this.showSuccess(`La demande ${req.reference} a été refusée.`);
      },
      error: () => {
        this.showError(`Erreur lors du refus de la demande ${req.reference}.`);
      }
    });
  }

  comiteAvis(req: Request): void {
    const avis = prompt("Saisir l'avis du comité pour " + req.reference + " :");
    if (!avis || avis.trim() === '') return;
  
     console.log("Avis comité pour", req.reference, avis);
    this.showSuccess(`Avis du comité enregistré pour ${req.reference}`);
  }
}