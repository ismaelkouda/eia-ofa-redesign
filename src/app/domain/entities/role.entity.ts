export class RoleEntity {
    nom: string;
    description: string;
    menu: string[]

    constructor(data?: Partial<RoleEntity>) {
        this.nom = data?.nom || '';
        this.description = data?.description || '';
        this.menu = data?.menu || [];
    }
}