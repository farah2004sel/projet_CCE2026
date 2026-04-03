import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RequestService } from 'src/app/core/services/request.service';
import { Request } from 'src/app/core/models/request.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-detail-demande',
  templateUrl: './detail-demande.component.html',
  styleUrls: ['./detail-demande.component.css']
})
export class DetailDemandeComponent implements OnInit, OnDestroy {
  demande!: Request;
  loading = true;
  isProcessing = false; // Nécessaire pour les boutons
  errorMessage = '';
  successMessage = '';
  comiteNote = '';
  private subscription: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private requestService: RequestService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) { this.loadDemande(id); }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadDemande(id: number): void {
    this.loading = true;
    this.requestService.getRequestById(id).subscribe({
      next: (data) => {
        this.demande = data;
        this.comiteNote = data.comiteAvis || '';
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Erreur de chargement';
        this.loading = false;
      }
    });
  }

  viewPDF(file: string): void {
    const token = localStorage.getItem('token');
    const url = `http://localhost:8089/api/v1/requests/demandes/${file}`;

    fetch(url, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error('Erreur lors de la récupération du fichier');
      return res.blob();
    })
    .then(blob => {
      const fileURL = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      window.open(fileURL, '_blank');
    })
    .catch(err => {
      this.errorMessage = "Impossible d'ouvrir le PDF.";
    });
  }
  downloadPDF(file: string): void {
    const token = localStorage.getItem('token');
    const url = `http://localhost:8089/api/v1/requests/demandes/${file}`; 
  
    fetch(url, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error('Erreur de téléchargement');
      return res.blob();
    })
    .then(blob => {
      const fileURL = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = file;  
      link.click();
      URL.revokeObjectURL(fileURL);
    })
    .catch(err => {
      this.errorMessage = "Erreur lors du téléchargement.";
    });
  }
  saveComiteAvis(): void {
    this.isProcessing = true;
    this.requestService.saveComiteAvis(this.demande.id, this.comiteNote).subscribe({
      next: () => {
        this.successMessage = "Avis enregistré";
        this.isProcessing = false;
      },
      error: () => {
        this.errorMessage = "Erreur";
        this.isProcessing = false;
      }
    });
  }

  approve(req: Request): void {
    this.isProcessing = true;
    this.requestService.updateStatus(req.id, 'Validé').subscribe({
      next: () => {
        req.status = 'Validé';
        this.isProcessing = false;
      },
      error: () => this.isProcessing = false
    });
  }

  reject(req: Request): void {
    const reason = prompt('Motif du refus :');
    if (!reason) return;
    this.isProcessing = true;
    this.requestService.rejectRequest(req.id, reason).subscribe({
      next: () => {
        req.status = 'Refusé';
        this.isProcessing = false;
      },
      error: () => this.isProcessing = false
    });
  }
}