import { Component, OnInit } from '@angular/core';
import { CommercantService } from 'src/app/core/services/commercant.service';
import { ToastrService } from 'ngx-toastr';
import { SearchService } from 'src/app/core/services/recherche.service';
@Component({
  selector: 'app-commercants',
  templateUrl: './commercants.component.html'
})
export class CommercantsComponent implements OnInit {

  commercants: any[] = [];
  filteredCommercants: any[] = [];
  loading: boolean = false;

  constructor(
    private commercantService: CommercantService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadCommercants();
  }

   private toastConfig = {
    positionClass: 'toast-top-center',
    timeOut: 4000,
    progressBar: true,
    closeButton: true
  };

   private handleError(err: any, customMsg?: string) {
    console.error(err);

    let message = customMsg || 'Une erreur est survenue';

    if (err?.error?.detail) {
      message = err.error.detail;
    } else if (err?.status === 0) {
      message = 'Serveur inaccessible ❌';
    } else if (err?.status === 403) {
      message = 'Accès refusé 🔒';
    } else if (err?.status === 404) {
      message = 'Commerçant introuvable ❓';
    } else if (err?.status === 500) {
      message = 'Erreur serveur ⚠️';
    }

    this.toastr.error(message, 'Erreur', this.toastConfig);
  }

   loadCommercants() {
    this.loading = true;

    this.commercantService.findAll().subscribe({
      next: (res: any) => {
        this.commercants = res;
        this.filteredCommercants = [...res];  
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.handleError(err, 'Impossible de charger les commerçants');
      }
    });
  }

    applyFilter(term: string) {
    if (!term) {
      this.filteredCommercants = [...this.commercants];
      return;
    }

    term = term.toLowerCase();

    this.filteredCommercants = this.commercants.filter(c =>
      (c.societe?.toLowerCase().includes(term)) ||
      (c.typePersonne?.toLowerCase().includes(term)) ||
      (c.address?.toLowerCase().includes(term)) ||
      (c.status?.toLowerCase().includes(term))
    );
  }

   accept(id: number) {
    this.commercantService.accept(id).subscribe({
      next: () => {
        this.toastr.success(
          'Commerçant accepté avec succès ✅',
          '',
          this.toastConfig
        );
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, "Erreur lors de l'acceptation")
    });
  }

   refuse(id: number) {
    const reason = prompt('Donner la raison');

    if (!reason || reason.trim() === '') {
      this.toastr.warning(
        'Veuillez saisir une raison ⚠️',
        '',
        this.toastConfig
      );
      return;
    }

    this.commercantService.refuse(id, reason).subscribe({
      next: () => {
        this.toastr.success(
          'Commerçant refusé ❌',
          '',
          this.toastConfig
        );
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, 'Erreur lors du refus')
    });
  }

   delete(id: number) {
    if (!confirm('Supprimer ce commerçant ?')) return;

    this.commercantService.delete(id).subscribe({
      next: () => {
        this.toastr.success(
          'Commerçant supprimé 🗑️',
          '',
          this.toastConfig
        );
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, 'Erreur lors de la suppression')
    });
  }
}