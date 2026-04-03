export interface Request {
  id: number;
  reference: string;
  commercantName: string; // ← ajouté pour ton HTML
  type: string;
  status: string;
  dateAdded: string;
  cardType?: string;
  date?: string;
  rejectReason?: string;
  avisComite?: string;
  documentPaths?: string;
  comiteAvis?: string;
  activite?: string;
  adresseSiege?: string;
  adresseActivite?: string;
  telephone?: string;
  responsableLegal?: string;
  dateValidite?: string;
  dateEmission?: string;
  numeroCarte?: string;
  pdfPath?: string;
}
export interface RequestDocument {
  label: string;
  category: string;
  file: File | null;
}

 