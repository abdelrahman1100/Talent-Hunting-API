export interface AuthResponse {
  id: number;
  name: string;
  email: string;
  user_img?: string;
  gender_id?: number;
  nationality_id?: number;
  roles: string[];
}
