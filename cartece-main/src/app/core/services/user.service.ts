import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment.development';
import { Observable } from 'rxjs'; 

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

   

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, this.getHeaders());
  }

  deactivate(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/${id}/deactivate`, {}, this.getHeaders());
  }
  findAll(role?: string) {
    let url = this.baseUrl;
    if(role) {
      url += `?role=${role}`;  
    }
    return this.http.get(url, this.getHeaders());
  }
  findByRole(role: string) {
    return this.http.get(`${this.baseUrl}/role?role=${role}`, this.getHeaders());
  }

  getCommercants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/commercants`, this.getHeaders());
  }
  
  getAgents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users`, this.getHeaders());
  }


}