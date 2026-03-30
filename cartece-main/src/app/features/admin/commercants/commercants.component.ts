import { Component, OnInit } from '@angular/core';
import { CommercantService } from 'src/app/core/services/commercant.service';
import { ToastrService } from 'ngx-toastr';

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

  toastConfig = {
    positionClass: 'toast-top-center',
    timeOut: 4000,
    progressBar: true,
    closeButton: true
  };

  ngOnInit(): void {
    this.loadCommercants();
  }

  private handleError(err: any, customMsg?: string) {
    console.error(err);
    let message = customMsg || 'Une erreur est survenue';

    if (err?.error?.detail) message = err.error.detail;
    else if (err?.status === 0) message = 'Serveur inaccessible ❌';
    else if (err?.status === 403) message = 'Accès refusé 🔒';
    else if (err?.status === 404) message = 'Commerçant introuvable ❓';
    else if (err?.status === 500) message = 'Erreur serveur ⚠️';

    this.toastr.error(message, 'Erreur', this.toastConfig);
  }
  loadCommercants() {
    this.loading = true;
    
    this.commercantService.getAllWithDemandes().subscribe({
      next: (res: any[]) => {
        // تصحيح الحقل status لكل commerçant
        this.commercants = res.map(c => ({
          ...c,
          status: (c.status || '').toUpperCase() // force uppercase
        }));
        this.filteredCommercants = [...this.commercants];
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
      (c.nom?.toLowerCase().includes(term)) ||
      (c.prenom?.toLowerCase().includes(term)) ||
      (c.email?.toLowerCase().includes(term)) ||
      (c.telephone?.toLowerCase().includes(term))
    );
  }

  deactivate(id: number) {
    if (!confirm('Voulez-vous désactiver ce compte ?')) return;
  
    this.commercantService.deactivate(id).subscribe({
      next: (res) => {
        this.toastr.success('Compte désactivé ⏸', '', this.toastConfig);
  
        // تحديث status مباشرة
        const index = this.filteredCommercants.findIndex(c => c.id === id);
        if (index !== -1) {
          this.filteredCommercants[index].status = 'INACTIVE';
          this.commercants[index].status = 'INACTIVE';
        }
      },
      error: (err) => this.handleError(err, 'Erreur lors de la désactivation')
    });
  }
  delete(id: number) {
    if (!confirm('Voulez-vous supprimer ce commerçant ?')) return;

    this.commercantService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Commerçant supprimé 🗑️', '', this.toastConfig);
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, 'Erreur lors de la suppression')
    });
  }
}