export type Role = 'Admin' | 'Student';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: Role;
  active: boolean;
}

/** Payload used by admins to create a user. Password is optional (a default is applied by the backend). */
export type NewUser = Omit<User, 'id'> & { password?: string };

export interface Credentials {
  username: string;
  password: string;
}

export interface SignUpRequest {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
}
