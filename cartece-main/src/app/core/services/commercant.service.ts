import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment.development';
import { HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CommercantService extends CrudService<any, number> {

   protected override resourceEndpoint = '/v1/commercants';

   override findAll(): Observable<any[]> {
    return this._http.get<any[]>(`${environment.apiUrl}${this.resourceEndpoint}`, this.getHeaders());
  }

   override delete(id: number): Observable<any> {
    return this._http.delete(`${environment.apiUrl}${this.resourceEndpoint}/${id}`, this.getHeaders());
  }

   accept(id: number): Observable<any> {
    return this._http.put(
      `${environment.apiUrl}${this.resourceEndpoint}/${id}/accept`,
      {},
      this.getHeaders()
    );
  }

   refuse(id: number, reason: string): Observable<any> {
    return this._http.put(
      `${environment.apiUrl}${this.resourceEndpoint}/${id}/refuse?reason=${encodeURIComponent(reason)}`,
      {},
      this.getHeaders()
    );
  }
  getAllWithDemandes() {
    return this._http.get<any[]>(
      `${environment.apiUrl}/v1/commercants/with-demandes`,
      this.getHeaders()
    );
  }
  activate(id: number): Observable<any> {
    return this._http.patch(
      `${environment.apiUrl}/v1/commercants/${id}/activate`,
      {},
      this.getHeaders()
    );
  }

  deactivate(id: number): Observable<any> {
    return this._http.patch(
      `${environment.apiUrl}/v1/commercants/${id}/deactivate`,
      {},
      this.getHeaders()
    );
  }
   protected override getHeaders() {
    const token = localStorage.getItem('token');
    console.log("TOKEN SENT =", token); 
  
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }
}