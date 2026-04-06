import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RequestService } from 'src/app/core/services/request.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Request } from 'src/app/core/models/request.model';

@Component({
  selector: 'app-dossier-detail',
  templateUrl: './dossier-detail.component.html',
  styleUrls: ['./dossier-detail.component.css']
})
export class DossierDetailComponent implements OnInit {

  loading = true;
  request: Request | null = null;
  profile: any = null;
  profileDocuments: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private requestService: RequestService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const userData = this.authService.getProfileData();
    const userRole = userData?.role?.roleName || userData?.roleName;
    const userId = userData?.userId || (userRole !== 'ADMIN' ? userData?.id : null);

    forkJoin({
      request: this.requestService.getRequestById(id).pipe(
        catchError(() => of(null))
      ),
      profile: userId
        ? this.authService.getProfile(userId).pipe(catchError(() => of(null)))
        : of(null),
      docs: userId
        ? this.authService.getProfileDocuments(userId).pipe(catchError(() => of(null)))
        : of(null)
    }).subscribe(({ request, profile, docs }) => {
      this.request = request;
      this.profile = profile;
      this.profileDocuments = this.parseDocs(docs);
      this.loading = false;
    });
  }

  private parseDocs(docs: any): string[] {
    if (Array.isArray(docs)) return docs;

    if (typeof docs === 'string' && docs.trim()) {
      return docs.split(';').filter((p: string) => p.trim());
    }

    if (docs && typeof docs === 'object') {
      return Object.values(docs).filter(
        (v): v is string => typeof v === 'string' && !!v
      );
    }

    return [];
  }

  getRequestDocuments(): string[] {
    if (!this.request?.documentPaths) return [];
    return this.request.documentPaths.split(';').filter((p) => p.trim());
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path.split('\\').pop() || path;
  }

  goBack(): void {
    this.router.navigate(['/commercant/request-list']);
  }
}