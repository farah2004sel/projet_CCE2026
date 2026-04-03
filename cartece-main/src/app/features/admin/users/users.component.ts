import { Component, OnInit } from '@angular/core';
import { UserService } from 'src/app/core/services/user.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html'
})
export class UsersComponent implements OnInit {

  users: any[] = [];
  loading: boolean = false;

  constructor(
    private userService: UserService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

   private handleError(err: any, customMsg?: string) {
    console.error(err);

    let message = customMsg || 'Une erreur inattendue s’est produite';
    if (err?.error) {
      if (typeof err.error === 'string') message = err.error;
      else if (err.error.message) message = err.error.message;
      else if (err.error.detail) message = err.error.detail;
      else if (err.error.errors) {
        const errors = Object.values(err.error.errors).flat();
        message = errors.join(' | ');
      }
    } else if (err?.status === 0) message = 'Serveur indisponible ❌';
    else if (err?.status === 400) message = 'Données invalides ❗';
    else if (err?.status === 401) message = 'Session expirée 🔐';
    else if (err?.status === 403) message = 'Accès refusé 🔒';
    else if (err?.status === 404) message = 'Utilisateur introuvable ❓';
    else if (err?.status === 500) message = 'Erreur serveur ⚠️';

    this.toastr.error(message, 'Erreur', {
      positionClass: 'toast-top-center',
      timeOut: 4000,
      progressBar: true,
      closeButton: true
    });
  }

   loadUsers(): void {
    this.loading = true;
  
    this.userService.findAll().subscribe({
      next: (res: any) => {
         this.users = res.filter((u: any) => 
          u.role?.roleName === 'ADMIN' || u.role?.roleName === 'agent administratif'
        );
  
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.handleError(err, 'Impossible de charger les utilisateurs');
      }
    });
  }

   deleteUser(id: number): void {
    if (!confirm('Voulez-vous supprimer cet utilisateur')) return;

    this.userService.delete(id).subscribe({
      next: () => {
        this.toastr.success('Utilisateur supprimé 🗑️', '', {
          positionClass: 'toast-top-center',
          timeOut: 4000,
          progressBar: true,
          closeButton: true
        });
        this.loadUsers();
      },
      error: (err) => this.handleError(err, 'Erreur lors de la suppression')
    });
  }

   deactivate(id: number): void {
    if (!confirm('Voulez-vous désactiver ce compte ?')) return;

    this.userService.deactivate(id).subscribe({
      next: () => {
        this.toastr.success('Compte désactivé ⏸', '', {
          positionClass: 'toast-top-center',
          timeOut: 4000,
          progressBar: true,
          closeButton: true
        });
        this.loadUsers();
      },
      error: (err: any) => this.handleError(err, 'Erreur lors de la désactivation')
    });
  }
}