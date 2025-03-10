export class UserEntity {
    user: {
      id?: string;
      email?: string;
      password: string;
      nom: string;
      matricule: string;
      prenoms: string;
      telephone: string;
      permissions: any[];
      profil?: {
        nom: string;
        slug: string;
        statut: string;
      };
      role?: {
        id: number;
        nom: string;
        slug: string;
      };
    };
    token?: {value: string};
    type?: string;
  
    constructor(data?: Partial<UserEntity>) {
      this.user = {
        id: data?.user?.id,
        email: data?.user?.email,
        permissions: data?.user?.permissions || [],
        matricule: data?.user?.matricule || '',
        password: data?.user?.password || '',
        nom: data?.user?.nom || '',
        prenoms: data?.user?.prenoms || '',
        telephone: data?.user?.telephone || '',
        profil: data?.user?.profil,
        role: data?.user?.role,
      };
      this.token = {
        value: data?.token?.value || ""
      };
      this.type = data?.type;
    }
  }
  