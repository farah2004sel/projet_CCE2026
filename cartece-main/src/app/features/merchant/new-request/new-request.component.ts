import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { RequestService } from 'src/app/core/services/request.service';
import { RequestDocument } from 'src/app/core/models/request.model';

@Component({
  selector: 'app-new-request',
  templateUrl: './new-request.component.html',
  styleUrls: ['./new-request.component.css']
})
export class NewRequestComponent implements OnInit {

  requestCategory: 'physique' | 'morale' | 'marches' = 'physique';
  cardType: 'Première demande' | 'Renouvellement' | 'Modification' = 'Première demande';

  documents: RequestDocument[] = [];

  fullProfileName: string = '';
  nationalityName: string = '';
  fullProfileAddress: string = '';

  activite: string = '';
  adresseSiege: string = '';
  adresseActivite: string = '';
  telephone: string = '';
  responsableLegal: string = '';

  profileData: any;
  fullProfile: any;
  nationalites: any[] = [];

  loading = false;
  isEditMode = false;
  requestId!: number;

  existingFiles: string[] = [];

  constructor(
    private authService: AuthService,
    private requestService: RequestService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {

     this.authService.profileData$.subscribe((data: any) => {
      this.profileData = data;
      const userRole = this.profileData?.role?.roleName || this.profileData?.roleName;
      const userId = this.profileData?.userId || (userRole !== 'ADMIN' ? this.profileData?.id : null);

      if (userId) {
        this.authService.getProfile(userId).subscribe(profile => {
          this.fullProfile = profile;

          this.fullProfileName = profile?.typePersonne === 'morale' ? profile?.societe || '': profile?.repName || ''; this.fullProfileAddress = profile?.address || '';
          this.activite = profile?.activite || '';
          this.adresseSiege = profile?.adresseSiege || '';
          this.adresseActivite = profile?.adresseActivite || '';
          this.responsableLegal = profile?.responsableLegal || '';
          // Pré-remplir téléphone depuis le profil ou depuis les données du compte
          if (!this.telephone) {
            this.telephone = profile?.telephone || this.profileData?.userPhone || '';
          }

          if (this.nationalites.length > 0) this.setNationalityName();
        });
      }
    });

     const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.requestId = +id;
      this.loadRequestForEdit(this.requestId);
    }

     this.authService.getAllNationalites().subscribe(nats => {
      this.nationalites = nats;
      if (this.fullProfile) this.setNationalityName();
    });

    this.updateDocumentList();
  }

  setNationalityName() {
    const nat = this.nationalites.find(n => n.id === this.fullProfile?.nationaliteId);
    if (nat) this.nationalityName = nat.nom;
  }

  updateDocumentList() {
    let baseDocs: any[] = [];

    if (this.requestCategory === 'physique') {
      baseDocs = [
        { label: 'Extrait de casier judiciaire (B3)', category: 'Spécifique', file: null },
        { label: 'Contrat de location du local', category: 'Spécifique', file: null }
      ];
    } else if (this.requestCategory === 'morale') {
      baseDocs = [
        { label: 'Statuts de la société', category: 'Spécifique', file: null },
        { label: 'Procès-verbal représentant légal', category: 'Spécifique', file: null }
      ];
    } else {
      baseDocs = [
        { label: 'Attestation identité responsable', category: 'Identité', file: null }
      ];
    }

    if (this.cardType === 'Renouvellement' || this.cardType === 'Modification') {
      baseDocs.push(
        { label: 'Ancienne carte', category: 'Renouvellement', file: null }
      );
    }

    this.documents = baseDocs;
  }

  onCategoryChange() {
    this.updateDocumentList();
  }

  onFileSelected(event: any, index: number) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('❌ PDF uniquement');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('❌ Taille maximale 2Mo');
      return;
    }

    this.documents[index].file = file;
  }

  submitRequest() {
     if (!this.activite?.trim() || !this.adresseSiege?.trim() || !this.adresseActivite?.trim() || !this.responsableLegal?.trim()) {
      alert('❌ Tous les champs sont obligatoires');
      return;
    }

    const userId = this.profileData?.userId || this.profileData?.id;

     if (this.isEditMode) {
      this.loading = true;
      const body = {
        type: this.requestCategory,
        cardType: this.cardType,
        activite: this.activite,
        adresseSiege: this.adresseSiege,
        adresseActivite: this.adresseActivite,
        telephone: this.telephone,
        responsableLegal: this.responsableLegal
      };

      this.requestService.updateRequest(this.requestId, body).subscribe({
        next: () => {
          this.loading = false;
          alert('✅ Modification effectuée avec succès');
          this.router.navigate(['/commercant/dashboard']);
        },
        error: () => {
          this.loading = false;
          alert('❌ Erreur lors de la modification');
        }
      });
      return;
    }

     const formData = new FormData();
    formData.append('category', this.requestCategory);
    formData.append('cardType', this.cardType);
    formData.append('activite', this.activite);
    formData.append('adresseSiege', this.adresseSiege);
    formData.append('adresseActivite', this.adresseActivite);
    formData.append('telephone', this.telephone);
    formData.append('responsableLegal', this.responsableLegal);

    this.documents.forEach(doc => {
      if (doc.file) formData.append('files', doc.file);
    });

    this.loading = true;
    this.requestService.submitRequest(userId, formData).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/commercant/dashboard']);
      },
      error: () => {
        this.loading = false;
        alert('❌ erreur');
      }
    });
  }

  cancel() {
    this.router.navigate(['/commercant/dashboard']);
  }

  loadRequestForEdit(id: number) {
    this.requestService.getOne(id).subscribe({
      next: (data: any) => {
        this.requestCategory = data.type;
        this.cardType = data.cardType;

        this.activite = data.activite || '';
        this.adresseSiege = data.adresseSiege || '';
        this.adresseActivite = data.adresseActivite || '';
        this.telephone = data.telephone || '';
        this.responsableLegal = data.responsableLegal || '';

        this.existingFiles = data.documentPaths ? data.documentPaths.split(';') : [];
        this.updateDocumentList();
      },
      error: () => alert('❌ erreur chargement')
    });
  }
}