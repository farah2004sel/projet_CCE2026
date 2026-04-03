import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment.development';
import { Request } from '../models/request.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RequestService {
  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): { headers: HttpHeaders } {
    let token = this.authService.getToken() || localStorage.getItem('token');
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

  getAllRequests(userId: number): Observable<Request[]> {
    return this.http.get<Request[]>(`${environment.apiUrl}/v1/requests/user/${userId}`, this.getAuthHeaders());
  }
  getRequestById(id: number): Observable<Request> {
    return this.http.get<Request>(
      `${environment.apiUrl}/v1/requests/${id}`,
      this.getAuthHeaders()
    );
  }
  submitRequest(userId: number, formData: FormData): Observable<any> {
    return this.http.post(`${environment.apiUrl}/v1/requests/create/${userId}`, formData, this.getAuthHeaders());
  }

  cancelRequest(requestId: number): Observable<any> {
    const token = this.authService.getToken() || localStorage.getItem('token');

    if (!token) {
      return new Observable((observer) =>
        observer.error({ status: 401, message: 'Utilisateur non authentifié' })
      );
    }

    return this.http.patch(
      `${environment.apiUrl}/v1/requests/${requestId}/cancel`,
      {}, // body vide
      { headers: new HttpHeaders({ 'Authorization': `Bearer ${token}` }) }
    );
  }

  updateRequest(id: number, body: any) {
    return this.http.put(`${environment.apiUrl}/v1/requests/${id}`, body, this.getAuthHeaders());
  }

  getOne(id: number) {
    return this.http.get(`${environment.apiUrl}/v1/requests/${id}`, this.getAuthHeaders());
  }

  // ================= Admin =================
  getAllAdminRequests(): Observable<Request[]> {
    return this.http.get<Request[]>(
      `${environment.apiUrl}/v1/requests/admin`,
      this.getAuthHeaders()
    );
  }

  updateStatus(id: number, status: string, extra?: { dateValidite?: string; dateEmission?: string; reason?: string }): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/v1/requests/admin/${id}/status`,
      { status, ...extra },
      this.getAuthHeaders()
    );
  }

  downloadCarte(id: number): Observable<Blob> {
    return this.http.get(
      `${environment.apiUrl}/v1/requests/${id}/carte`,
      { ...this.getAuthHeaders(), responseType: 'blob' }
    );
  }

  rejectRequest(id: number, reason: string): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/v1/requests/admin/${id}/reject`,
      { reason },
      this.getAuthHeaders()
    );
  }
  saveComiteAvis(id: number, avis: string) {
    return this.http.put(
      `${environment.apiUrl}/v1/requests/${id}/comite-avis`,
      { avis },
      this.getAuthHeaders()
    );
  }

  sendForReview(id: number): Observable<any> {
    return this.http.put(
      `${environment.apiUrl}/v1/requests/admin/${id}/status`,
      { status: 'Informations à vérifier' },
      this.getAuthHeaders()
    );
  }
}