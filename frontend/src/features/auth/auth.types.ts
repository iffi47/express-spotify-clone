export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
}

export interface LoginResponse {
  _id: string;
  email: string;
  isAdmin: boolean;
  profilePicture: string;
  token: string;
}
