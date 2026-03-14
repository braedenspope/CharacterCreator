import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  isSignUp = signal(false);
  loading = signal(false);
  errorMessage = signal('');
  hidePassword = signal(true);

  readonly form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  toggleMode(): void {
    this.isSignUp.update((v) => !v);
    this.errorMessage.set('');
  }

  togglePasswordVisibility(): void {
    this.hidePassword.update((v) => !v);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password } = this.form.value;

    try {
      if (this.isSignUp()) {
        await this.authService.signUp(email, password);
        this.errorMessage.set('');
        this.isSignUp.set(false);
        // After sign-up, user may need to verify email
        this.errorMessage.set('Account created. Please check your email to verify, then sign in.');
      } else {
        await this.authService.signIn(email, password);

        // Check if admin
        const isAdmin = await firstValueFrom(this.authService.isAdmin$);
        if (isAdmin) {
          await this.router.navigate(['/admin']);
        } else {
          await this.router.navigate(['/create']);
        }
      }
    } catch (err: any) {
      this.errorMessage.set(err?.message ?? 'Authentication failed. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
