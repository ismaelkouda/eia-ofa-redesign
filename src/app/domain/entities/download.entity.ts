export class DownloadEntity {
    nom: string;
    taille: string;
    date: string;
  
    constructor(data?: Partial<DownloadEntity>) {
        this.nom = data?.nom || '';
        this.taille = data?.taille || '';
        this.date = data?.date || '';
    }
}