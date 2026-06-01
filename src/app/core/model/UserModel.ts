export interface PermissionItem {
  manage?: boolean;
  add?: boolean;
  delete?: boolean;
  label: string;
}

export interface Company {
  id: number;
  name: string;
}
export interface Role {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Permissions {
  dashboard?: PermissionItem[];
  users?: PermissionItem[];
  reports?: PermissionItem[];
  banners?: PermissionItem[];
  departments?: PermissionItem[];
  settings?: PermissionItem[];
  rolePermission?: PermissionItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  permissions: Permissions;
}

export type UsersDTO = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role | null;
  company: Company | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export class UsersList {
  constructor(
    public id: number,
    public name: string,
    public email: string,
    public password: string,
    public role: Role | null,
    public isActive: boolean,
    public company: Company | null,
    public createdAt: Date,
    public updatedAt: Date,
  ) {}

  static fromJson(json: UsersDTO): UsersList {
    return new UsersList(
      json.id,
      json.name,
      json.email,
      json.password,
      json.role,
      json.isActive,
      json.company ?? null,
      new Date(json.createdAt),
      new Date(json.updatedAt),
    );
  }
}
