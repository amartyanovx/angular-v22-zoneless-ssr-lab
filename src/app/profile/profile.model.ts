export interface ProfileModel {
  fullName: string;
  username: string;
  email: string;
  age: number | null;
  bio: string;
}

export type ProfileSubmitState = 'idle' | 'submitting' | 'success' | 'invalid' | 'error';

export const EMPTY_PROFILE: ProfileModel = {
  fullName: '',
  username: '',
  email: '',
  age: null,
  bio: '',
};
