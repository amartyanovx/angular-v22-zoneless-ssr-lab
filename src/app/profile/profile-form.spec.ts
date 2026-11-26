import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileForm } from './profile-form';
import { ProfileModel } from './profile.model';

const VALID_PROFILE: ProfileModel = {
  fullName: 'Ada Lovelace',
  username: 'ada_lovelace',
  email: 'ada@example.com',
  age: 36,
  bio: 'Mathematician and writer.',
};

function sleep(ms: number): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, ms);
  return promise;
}

async function waitFor(predicate: () => boolean, timeoutMs = 4000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate()) {
      return;
    }
    await sleep(25);
  }
  throw new Error('Timed out waiting for condition.');
}

async function createFixture(): Promise<ComponentFixture<ProfileForm>> {
  await TestBed.configureTestingModule({
    imports: [ProfileForm],
    providers: [provideZonelessChangeDetection()],
  }).compileComponents();
  const fixture = TestBed.createComponent(ProfileForm);
  await fixture.whenStable();
  return fixture;
}

async function waitForStableValidForm(fixture: ComponentFixture<ProfileForm>): Promise<void> {
  const form = fixture.componentInstance.profileForm;
  await sleep(650);
  await waitFor(() => form().valid() && !form().pending());
}

function submitForm(fixture: ComponentFixture<ProfileForm>): void {
  const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('ProfileForm', () => {
  it('reports synchronous errors for an empty form', async () => {
    const fixture = await createFixture();
    const form = fixture.componentInstance.profileForm;

    expect(form().valid()).toBe(false);
    expect(form().invalid()).toBe(true);
    expect(form.fullName().errors().some((error) => error.kind === 'required')).toBe(true);
    expect(form.username().errors().some((error) => error.kind === 'required')).toBe(true);
    expect(form.email().errors().some((error) => error.kind === 'required')).toBe(true);
    expect(form.age().errors().some((error) => error.kind === 'required')).toBe(true);
  });

  it('becomes valid after async availability checks', async () => {
    const fixture = await createFixture();
    fixture.componentInstance.model.set({ ...VALID_PROFILE });
    await waitForStableValidForm(fixture);

    expect(fixture.componentInstance.profileForm().valid()).toBe(true);
    expect(fixture.componentInstance.profileForm().invalid()).toBe(false);
    expect(fixture.componentInstance.profileForm.username().errors()).toHaveLength(0);
    expect(fixture.componentInstance.profileForm.email().errors()).toHaveLength(0);
  });

  it('rejects a taken username after the async check', async () => {
    const fixture = await createFixture();
    fixture.componentInstance.model.set({ ...VALID_PROFILE, username: 'taken_user' });

    await waitFor(() =>
      fixture.componentInstance.profileForm
        .username()
        .errors()
        .some((error) => error.kind === 'usernameTaken'),
    );

    expect(fixture.componentInstance.profileForm().valid()).toBe(false);
  });

  it('rejects a taken email after the async check', async () => {
    const fixture = await createFixture();
    fixture.componentInstance.model.set({ ...VALID_PROFILE, email: 'taken@example.com' });

    await waitFor(() =>
      fixture.componentInstance.profileForm
        .email()
        .errors()
        .some((error) => error.kind === 'emailTaken'),
    );

    expect(fixture.componentInstance.profileForm().valid()).toBe(false);
  });

  it('blocks submission while the form is invalid', async () => {
    const fixture = await createFixture();
    submitForm(fixture);

    await waitFor(() => fixture.componentInstance.submitState() === 'invalid');

    expect(fixture.componentInstance.submitState()).toBe('invalid');
  });

  it('submits a valid profile and exposes the submit state', async () => {
    const fixture = await createFixture();
    fixture.componentInstance.model.set({ ...VALID_PROFILE });
    await waitForStableValidForm(fixture);
    submitForm(fixture);

    await waitFor(() => fixture.componentInstance.submitState() === 'success');

    expect(fixture.componentInstance.submitState()).toBe('success');
  });

  it('updates the DOM zoneless when the model changes', async () => {
    expect('Zone' in globalThis).toBe(false);
    const fixture = await createFixture();
    const status = fixture.nativeElement.querySelector('[data-testid="summary-status"]') as HTMLElement;

    expect(status.textContent).toContain('Invalid');

    fixture.componentInstance.model.set({ ...VALID_PROFILE });
    await waitForStableValidForm(fixture);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(status.textContent).toContain('Valid');
  });
});
