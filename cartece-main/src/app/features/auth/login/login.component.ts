import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoginRequest, LoginResponse } from 'src/app/core/models/auth.model';
import { LocalStorageService } from 'src/app/shared/local-storage.service';
import { switchMap, of, catchError } from 'rxjs';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  FormLogin!: FormGroup;  
  loading = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private localStorageService: LocalStorageService
  ) {}

  ngOnInit(): void {
    this.FormLogin = this.formBuilder.group({
      usernameOrEmail: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  login(): void {
    if (this.FormLogin.invalid) {
      this.FormLogin.markAllAsTouched();
      return;
    }

    const payload: LoginRequest = this.FormLogin.value;
    this.loading = true;
    this.errorMessage = '';

    this.authService.login(payload).pipe(
      switchMap((res: LoginResponse) => {

         this.authService.setCookies('token', res.token);
        localStorage.setItem('token', res.token);
        this.localStorageService.saveData('userConnected', JSON.stringify(res.user));
        this.authService.setProfileData(res.user);

        const userRole = res.user?.role?.roleName;
        const userId = res.user?.id;

         if (userRole === 'ADMIN') {
          this.router.navigate(['admin/dashboard']);
          return of(null); 
        }

         if (userRole?.toLowerCase() === 'commercant') {
          if (!userId) {
            this.router.navigate(['/']);
            return of(null);
          }

           return this.authService.getProfile(userId).pipe(
            catchError(err => {
               if (err.status === 404) {
                this.router.navigate(['/accueil/profile']);
                return of(null);
              }
               throw err;
            })
          );
        }

         this.router.navigate(['/']);
        return of(null);
      })
    ).subscribe({
      next: (profile) => {
        this.loading = false;

         if (profile) {
          this.router.navigate(['/accueil/commercant']);
        }
      },
      error: (err) => {
        this.loading = false;

         if (err.status === 400) {
          this.errorMessage = "Login ou mot de passe incorrect";
        } else {
          this.errorMessage = "Erreur lors de la connexion";
        }
      }
    });
  }
}