import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment.development';

@Injectable({ providedIn: 'root' })
export class UserService {
  private baseUrl = `${environment.apiUrl}/v1/users`;  

  constructor(private http: HttpClient, private authService: AuthService) {}

   private getHeaders(): { headers: HttpHeaders } {
    const token = this.authService.getToken();
    console.log('Token envoyé:', token);  
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }

   findAll() {
    return this.http.get(this.baseUrl, this.getHeaders());
  }

   delete(id: number) {
    return this.http.delete(`${this.baseUrl}/${id}`, this.getHeaders());
  }

   changeRole(userId: number, roleId: number) {
    return this.http.put(
      `${this.baseUrl}/${userId}/role/${roleId}`,
      {},           
      this.getHeaders()   
    );
  }
}