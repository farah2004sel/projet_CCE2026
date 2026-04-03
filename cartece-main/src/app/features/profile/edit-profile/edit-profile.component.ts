import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

interface Nationalite {
  id: number;
  nom: string;
  code?: string;
  flagUrl?: string;
}

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})
export class EditProfileComponent implements OnInit {

  profileForm!: FormGroup;
  nationalites: Nationalite[] = [];
  loading = false;
  isNew = true;
  userId!: number;
  existingDocuments: { [key: string]: string } = {};
  selectedFiles: { [key: string]: File } = {};
  replaceMode: { [key: string]: boolean } = {};

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const userData = this.authService.getProfileData();
    this.userId = userData?.id!;

    this.profileForm = this.fb.group({
      typePersonne: ['physique', Validators.required],
      societe: [''],
      repName: [''],
      birthDate: ['', Validators.required],
      birthPlace: ['', Validators.required],
      residenceDate: ['', Validators.required],
      address: ['', Validators.required],
      nationaliteId: [null, Validators.required],
      legalForm: [''],
      repNationality: ['']
    });

    this.applyConditionalValidators();

    this.profileForm.get('typePersonne')?.valueChanges.subscribe(() => {
      this.applyConditionalValidators();
    });

    this.loadNationalites();
    this.loadProfile();
  }

  private applyConditionalValidators(): void {
    const type = this.profileForm.get('typePersonne')?.value;

    const repName = this.profileForm.get('repName');
    const societe = this.profileForm.get('societe');
    const legalForm = this.profileForm.get('legalForm');
    const repNationality = this.profileForm.get('repNationality');

    repName?.clearValidators();
    societe?.clearValidators();
    legalForm?.clearValidators();
    repNationality?.clearValidators();

    if (type === 'physique') {
      repName?.setValidators([Validators.required]);
    }

    if (type === 'morale') {
      repName?.setValidators([Validators.required]);
      societe?.setValidators([Validators.required]);
      legalForm?.setValidators([Validators.required]);
      repNationality?.setValidators([Validators.required]);
    }

    repName?.updateValueAndValidity();
    societe?.updateValueAndValidity();
    legalForm?.updateValueAndValidity();
    repNationality?.updateValueAndValidity();
  }

  private loadNationalites(): void {
    this.authService.getAllNationalites().subscribe({
      next: (data) => {
        this.nationalites = data.map((n: any) => ({
          ...n,
          id: Number(n.id),
          flagUrl: n.code
            ? `assets/flags/${n.code.toLowerCase()}.png`
            : 'assets/flags/no-flag.png'
        }));
      }
    });
  }

  private loadProfile(): void {
    if (!this.userId) return;

    const userData = this.authService.getProfileData();

    this.authService.getProfile(this.userId).subscribe({
      next: (data: any) => {
        if (data) {
          this.isNew = !data.id;
          this.profileForm.patchValue({
            typePersonne: data.typePersonne || 'physique',
            societe: data.societe || '',
            repName: data.repName || '',
            birthDate: data.birthDate || '',
            birthPlace: data.birthPlace || '',
            residenceDate: data.residenceDate || '',
            address: data.address || '',
            nationaliteId: data.nationaliteId ? Number(data.nationaliteId)
                          : (userData?.nationaliteId ? Number(userData.nationaliteId) : null),
            legalForm: data.legalForm || '',
            repNationality: data.repNationality || ''
          });

          this.applyConditionalValidators();
        }
      },
      error: () => {
        // Nouveau profil : pré-remplir nationalité depuis le compte
        if (userData?.nationaliteId) {
          this.profileForm.patchValue({ nationaliteId: Number(userData.nationaliteId) });
        }
      }
    });

    this.loadExistingDocuments();
  }

  private loadExistingDocuments(): void {
    this.authService.getProfileDocuments(this.userId).pipe(
      catchError(() => of(null))
    ).subscribe((res: any) => {
      if (res && typeof res === 'object' && !Array.isArray(res)) {
        this.existingDocuments = res;
      } else {
        this.existingDocuments = {};
      }
    });
  }

  getExistingDoc(key: string): string | null {
    return this.existingDocuments[key] || null;
  }

  getDocUrl(key: string): string {
    const filename = this.existingDocuments[key];
    if (!filename) return '';
    return `http://localhost:8089/api/v1/commercants/profile/${this.userId}/document/${filename}`;
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path.split('\\').pop() || path;
  }

  toggleReplace(key: string): void {
    this.replaceMode[key] = !this.replaceMode[key];
  }

  onFileSelected(event: any, fieldName: string): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFiles[fieldName] = file;
    } else if (file) {
      this.toastr.warning('Seuls les fichiers PDF sont autorisés');
      event.target.value = '';
    }
  }

  save(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      this.toastr.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const payload = this.profileForm.value;
    this.loading = true;

    const obs = this.isNew
      ? this.authService.createProfile(this.userId, payload)
      : this.authService.updateProfile(this.userId, payload);

    obs.subscribe({
      next: () => {
        this.isNew = false;

        if (Object.keys(this.selectedFiles).length > 0) {
          const formData = new FormData();

          for (const key of Object.keys(this.selectedFiles)) {
            formData.append(key, this.selectedFiles[key]);
          }

          this.authService.uploadProfileDocuments(this.userId, formData).subscribe({
            next: () => {
              this.loading = false;
              this.selectedFiles = {};
              this.toastr.success('Profil et documents enregistrés avec succès');
              this.router.navigate(['/commercant/dashboard']);
            },
            error: () => {
              this.loading = false;
              this.toastr.warning('Profil enregistré, erreur upload documents');
            }
          });
        } else {
          this.loading = false;
          this.toastr.success('Profil enregistré avec succès');
          this.router.navigate(['/commercant/dashboard']);
        }
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Erreur serveur');
      }
    });
  }
}