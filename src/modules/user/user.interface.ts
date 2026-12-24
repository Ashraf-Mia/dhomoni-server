export type Role = "admin" | "volunteer" | "donor";
export type UserStatus = "active" | "blocked";

export interface IUser {
  name: string;
  email: string;
  image?: string;
  role: Role;
  status: UserStatus;
  bloodGroup: string;
  district: string;
  upazila: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
}
