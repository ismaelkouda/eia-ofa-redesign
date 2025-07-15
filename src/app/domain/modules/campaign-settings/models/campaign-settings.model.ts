export interface Classification {
  code: string;
  description: string;
  categories: Category[];
}

export interface Category {
  code: string;
  classificationCode: string;
}

export interface Position {
  code: string;
  name: string;
  nameString: string;
}

export interface OrganizationalEntity {
  id: string;
  name: string | null;
  code: string;
  level: number;
} 