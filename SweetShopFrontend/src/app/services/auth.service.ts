import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
}

interface AuthResponse {
  token: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/auth';
  readonly currentUser = signal<AuthUser | null>(this.loadUser());

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response) => {
        localStorage.setItem('sweetshop_token', response.token);
        localStorage.setItem('sweetshop_user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
      })
    );
  }

  register(nombre: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { nombre, email, password }).pipe(
      tap((response) => {
        localStorage.setItem('sweetshop_token', response.token);
        localStorage.setItem('sweetshop_user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('sweetshop_token');
    localStorage.removeItem('sweetshop_user');
    this.currentUser.set(null);
  }

  private loadUser(): AuthUser | null {
    try {
      const rawUser = localStorage.getItem('sweetshop_user');
      return rawUser ? JSON.parse(rawUser) as AuthUser : null;
    } catch {
      return null;
    }
  }
}
