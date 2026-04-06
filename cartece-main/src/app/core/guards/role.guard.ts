import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { LocalStorageService } from '../../shared/local-storage.service';
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const storageService = inject(LocalStorageService);

  const expectedRole = route.data?.['role'];


  const userEncrypted = storageService.getData('userConnected');
  let user: any = null;

  if (userEncrypted) {
    try {
      user = JSON.parse(userEncrypted);
    } catch (error) {
      console.error('Erreur parsing userConnected:', error);
      storageService.removeData('userConnected');
      router.navigate(['/auth/login']);
      return false;
    }
  }

  if (!user) {
    router.navigate(['/auth/login']);
    return false;
  }

  const userRole = user.role?.roleName;

  if (userRole?.toUpperCase() !== expectedRole?.toUpperCase()) {
    if (userRole?.toUpperCase() === 'ADMIN') {
      router.navigate(['/admin/dashboard']);
    } else {
      router.navigate(['/']);
    }
    return false;
  }

  return true;
};