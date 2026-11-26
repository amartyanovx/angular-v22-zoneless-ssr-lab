import { Injectable } from '@angular/core';
import { ProfileModel } from './profile.model';

const TAKEN_USERNAMES: Readonly<Record<string, true>> = {
  admin: true,
  root: true,
  taken_user: true,
};
const TAKEN_EMAILS: Readonly<Record<string, true>> = {
  'taken@example.com': true,
};
const CHECK_DELAY_MS = 220;
const SAVE_DELAY_MS = 320;

@Injectable({ providedIn: 'root' })
export class ProfileApi {
  async isUsernameAvailable(username: string, signal?: AbortSignal): Promise<boolean> {
    await this.delay(CHECK_DELAY_MS, signal);
    return !Object.hasOwn(TAKEN_USERNAMES, username.trim().toLowerCase());
  }

  async isEmailAvailable(email: string, signal?: AbortSignal): Promise<boolean> {
    await this.delay(CHECK_DELAY_MS, signal);
    return !Object.hasOwn(TAKEN_EMAILS, email.trim().toLowerCase());
  }

  async saveProfile(profile: ProfileModel): Promise<{ id: string }> {
    await this.delay(SAVE_DELAY_MS);
    return { id: profile.username.trim().toLowerCase() };
  }

  private delay(ms: number, signal?: AbortSignal): Promise<void> {
    const { promise, resolve, reject } = Promise.withResolvers<void>();

    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return promise;
    }

    const onAbort = (): void => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
    return promise;
  }
}
