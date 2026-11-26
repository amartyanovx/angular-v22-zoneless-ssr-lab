import { Component } from '@angular/core';
import { ProfileForm } from './profile/profile-form';

@Component({
  selector: 'app-root',
  imports: [ProfileForm],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
