export class RoleEntity {
  name: string;
  description: string;
  permissions: string[];

  constructor(data?: Partial<RoleEntity>) {
    this.name = data?.name || '';
    this.description = data?.description || '';
    this.permissions = data?.permissions || [];
  }
}
