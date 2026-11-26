import { Component, computed, inject, resource, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  max,
  maxLength,
  min,
  minLength,
  pattern,
  required,
  validateAsync,
} from '@angular/forms/signals';
import { ProfileApi } from './profile-api';
import { EMPTY_PROFILE, ProfileModel, ProfileSubmitState } from './profile.model';

@Component({
  selector: 'app-profile-form',
  imports: [FormField, FormRoot],
  templateUrl: './profile-form.html',
  styleUrl: './profile-form.scss',
})
export class ProfileForm {
  private readonly api = inject(ProfileApi);

  readonly model = signal<ProfileModel>({ ...EMPTY_PROFILE });
  readonly submitState = signal<ProfileSubmitState>('idle');

  readonly profileForm = form(
    this.model,
    (path) => {
      required(path.fullName, { message: 'Full name is required.' });
      minLength(path.fullName, 2, { message: 'Use at least 2 characters.' });
      maxLength(path.fullName, 60, { message: 'Use at most 60 characters.' });

      required(path.username, { message: 'Username is required.' });
      minLength(path.username, 3, { message: 'Use at least 3 characters.' });
      pattern(path.username, /^[a-z0-9_]+$/, {
        message: 'Use lowercase letters, digits, and underscores only.',
      });
      validateAsync(path.username, {
        params: (context) => context.value().trim().toLowerCase(),
        debounce: 250,
        factory: (params) =>
          resource({
            params,
            loader: ({ params: value, abortSignal }) =>
              value === undefined
                ? Promise.resolve(true)
                : this.api.isUsernameAvailable(value, abortSignal),
          }),
        onSuccess: (available) =>
          available ? undefined : { kind: 'usernameTaken', message: 'This username is taken.' },
        onError: () => ({
          kind: 'usernameCheckFailed',
          message: 'Could not check this username.',
        }),
      });

      required(path.email, { message: 'Email is required.' });
      email(path.email, { message: 'Enter a valid email address.' });
      validateAsync(path.email, {
        params: (context) => context.value().trim().toLowerCase(),
        debounce: 250,
        factory: (params) =>
          resource({
            params,
            loader: ({ params: value, abortSignal }) =>
              value === undefined
                ? Promise.resolve(true)
                : this.api.isEmailAvailable(value, abortSignal),
          }),
        onSuccess: (available) =>
          available ? undefined : { kind: 'emailTaken', message: 'This email is already used.' },
        onError: () => ({
          kind: 'emailCheckFailed',
          message: 'Could not check this email.',
        }),
      });

      required(path.age, { message: 'Age is required.' });
      min(path.age, 18, { message: 'You must be at least 18.' });
      max(path.age, 120, { message: 'Enter an age up to 120.' });

      maxLength(path.bio, 200, { message: 'Use at most 200 characters.' });
    },
    {
      name: 'profile',
      submission: {
        action: async (field) => {
          this.submitState.set('submitting');
          try {
            await this.api.saveProfile(field().value());
            this.submitState.set('success');
            return undefined;
          } catch {
            this.submitState.set('error');
            return [{ kind: 'saveFailed', message: 'Could not save the profile.' }];
          }
        },
        onInvalid: () => {
          this.submitState.set('invalid');
        },
      },
    },
  );

  protected readonly summaryStatus = computed(() => {
    const state = this.profileForm();
    if (state.pending()) {
      return 'Checking availability';
    }
    if (state.invalid()) {
      return 'Invalid';
    }
    if (state.valid()) {
      return 'Valid';
    }
    return 'Incomplete';
  });

  protected readonly submitLabel = computed(() => {
    switch (this.submitState()) {
      case 'submitting':
        return 'Submitting';
      case 'success':
        return 'Saved';
      case 'invalid':
        return 'Blocked by validation';
      case 'error':
        return 'Save failed';
      default:
        return 'Not submitted';
    }
  });

  protected readonly pendingCount = computed(
    () =>
      [
        this.profileForm.fullName(),
        this.profileForm.username(),
        this.profileForm.email(),
        this.profileForm.age(),
        this.profileForm.bio(),
      ].filter((field) => field.pending()).length,
  );

  protected showErrors(state: {
    readonly touched: () => boolean;
    readonly errors: () => readonly unknown[];
  }): boolean {
    return (state.touched() || this.submitState() === 'invalid') && state.errors().length > 0;
  }
}
