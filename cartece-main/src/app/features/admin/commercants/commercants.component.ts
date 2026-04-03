import { Component, OnInit } from '@angular/core';
import { CommercantService } from 'src/app/core/services/commercant.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-commercants',
  templateUrl: './commercants.component.html',
  styleUrls: ['./commercants.component.css']
})
export class CommercantsComponent implements OnInit {

  commercants: any[] = [];
  filteredCommercants: any[] = [];
  nationalites: any[] = [];
  loading = false;
  searchTerm = '';

  toastConfig = {
    positionClass: 'toast-top-center',
    timeOut: 3500,
    progressBar: true,
    closeButton: true
  };

  constructor(
    private commercantService: CommercantService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.authService.getAllNationalites().subscribe(data => this.nationalites = data);
    this.loadCommercants();
  }

  getNationalityName(id: number): string {
    const nat = this.nationalites.find(n => Number(n.id) === Number(id));
    return nat ? nat.nom : '—';
  }

  loadCommercants(): void {
    this.loading = true;
    this.commercantService.getAllWithDemandes().subscribe({
      next: (res: any[]) => {
        this.commercants = res.map(c => ({ ...c, status: (c.status || 'ACTIVE').toUpperCase() }));
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.handleError(err, 'Impossible de charger les commerçants');
      }
    });
  }

  applyFilter(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredCommercants = this.commercants.filter(c =>
      !term ||
      (c.societe?.toLowerCase().includes(term)) ||
      (c.repName?.toLowerCase().includes(term)) ||
      (c.telephone?.toLowerCase().includes(term))
    );
  }

  toggleStatus(c: any): void {
    if (c.status === 'ACTIVE') {
      this.commercantService.deactivate(c.id).subscribe({
        next: () => {
          c.status = 'INACTIVE';
          this.toastr.warning('Compte désactivé', '', this.toastConfig);
        },
        error: (err) => this.handleError(err, 'Erreur lors de la désactivation')
      });
    } else {
      this.commercantService.activate(c.id).subscribe({
        next: () => {
          c.status = 'ACTIVE';
          this.toastr.success('Compte activé', '', this.toastConfig);
        },
        error: (err) => this.handleError(err, 'Erreur lors de l\'activation')
      });
    }
  }

  delete(id: number): void {
    if (!confirm('Voulez-vous supprimer définitivement ce commerçant ?')) return;
    this.commercantService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Commerçant supprimé', '', this.toastConfig);
        this.loadCommercants();
      },
      error: (err) => this.handleError(err, 'Erreur lors de la suppression')
    });
  }

  private handleError(err: any, msg: string): void {
    console.error(err);
    let message = msg;
    if (err?.status === 0) message = 'Serveur inaccessible';
    else if (err?.status === 403) message = 'Accès refusé';
    else if (err?.status === 404) message = 'Commerçant introuvable';
    this.toastr.error(message, 'Erreur', this.toastConfig);
  }
}
