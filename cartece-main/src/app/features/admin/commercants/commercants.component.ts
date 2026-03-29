import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/core/services/user.service';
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
    private userService: UserService,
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
  
    this.userService.getCommercants().subscribe({
      next: (res: any[]) => {
         this.commercants = res.filter((c: any) =>
          c.role?.roleName?.toLowerCase() === 'commercant'
      );
  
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

    this.userService.deactivate(id).subscribe({
      next: () => {
        this.toastr.success('Compte désactivé ⏸', '', this.toastConfig);
        this.loadCommercants();
      },
      error: (err: any) => this.handleError(err, 'Erreur lors de la désactivation')
    });
  }

  delete(id: number) {
    if (!confirm('Voulez-vous supprimer ce commerçant ?')) return;

    this.userService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Commerçant supprimé 🗑️', '', this.toastConfig);
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, 'Erreur lors de la suppression')
    });
  }
}