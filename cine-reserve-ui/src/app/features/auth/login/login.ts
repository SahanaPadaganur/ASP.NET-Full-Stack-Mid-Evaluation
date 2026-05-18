import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule], // Need FormsModule for ngModel
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);

  credentials = { username: '', password: '' };
  errorMessage = '';

  onLogin() {
    this.authService.login(this.credentials).subscribe({
      next: () => {
        // Upon successful login, redirect to the booking screen!
        this.router.navigate(['/book']);
      },
      error: (err) => {
        this.errorMessage = 'Invalid username or password.';
      }
    });
  }

  // Quick helper to register a test user if they don't exist
  onRegister() {
    this.authService.register(this.credentials).subscribe({
      next: () => alert('Registration successful! You can now log in.'),
      error: () => this.errorMessage = 'Username already exists.'
    });
  }
}