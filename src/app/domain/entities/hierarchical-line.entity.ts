export class HierarchicalLineEntity {
    nom: string;
    situation: string;
    niveau: number;
    secteur: string;
    effectifPrevu: number;
    effectifReel: number;
    categorie: string;
    position: number;
    description: string;
  
    constructor(data?: Partial<HierarchicalLineEntity>) {
        this.nom = data?.nom || '';
        this.situation = data?.situation || '';
        this.niveau = data?.niveau || 0;
        this.secteur = data?.secteur || '';
        this.effectifPrevu = data?.effectifPrevu || 0;
        this.effectifReel = data?.effectifReel || 0;
        this.categorie = data?.categorie || '';
        this.position = data?.position || 0;
        this.description = data?.description || '';
    }
}