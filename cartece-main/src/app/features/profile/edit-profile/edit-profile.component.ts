import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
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
  existingDocuments: string[] = [];
  selectedFiles: { [key: string]: File } = {};

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.userId = this.authService.getProfileData()?.id!;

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
            nationaliteId: data.nationaliteId ? Number(data.nationaliteId) : null,
            legalForm: data.legalForm || '',
            repNationality: data.repNationality || ''
          });

          this.applyConditionalValidators();
        }
      }
    });

    this.loadExistingDocuments();
  }

  private loadExistingDocuments(): void {
    this.authService.getProfileDocuments(this.userId).pipe(
      catchError(() => of(null))
    ).subscribe((res: any) => {
      if (Array.isArray(res)) {
        this.existingDocuments = res;
      } else if (typeof res === 'string' && res.trim()) {
        this.existingDocuments = res.split(';').filter((p: string) => p.trim());
      } else if (res && typeof res === 'object') {
        this.existingDocuments = Object.values(res).filter(
          (v): v is string => typeof v === 'string' && !!v
        );
      } else {
        this.existingDocuments = [];
      }
    });
  }

  getFileName(path: string): string {
    return path.split('/').pop() || path.split('\\').pop() || path;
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
              this.loadExistingDocuments();
            },
            error: () => {
              this.loading = false;
              this.toastr.warning('Profil enregistré, erreur upload documents');
            }
          });
        } else {
          this.loading = false;
          this.toastr.success('Profil enregistré avec succès');
        }
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Erreur serveur');
      }
    });
  }
}