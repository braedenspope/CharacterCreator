import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private supabase: SupabaseClient;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAdminSubject = new BehaviorSubject<boolean>(false);
  private token: string | null = null;

  currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();
  isAdmin$: Observable<boolean> = this.isAdminSubject.asObservable();

  constructor() {
    this.supabase = createClient(environment.supabase.url, environment.supabase.anonKey);
    this.restoreSession();
    this.listenToAuthChanges();
  }

  private async restoreSession(): Promise<void> {
    const { data: { session } } = await this.supabase.auth.getSession();
    this.handleSession(session);
  }

  private listenToAuthChanges(): void {
    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.handleSession(session);
    });
  }

  private handleSession(session: Session | null): void {
    if (session) {
      this.token = session.access_token;
      this.currentUserSubject.next(session.user);
      const role = session.user?.app_metadata?.['role'];
      this.isAdminSubject.next(role === 'admin');
    } else {
      this.token = null;
      this.currentUserSubject.next(null);
      this.isAdminSubject.next(false);
    }
  }

  async signIn(email: string, password: string): Promise<User | null> {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }

  async signUp(email: string, password: string): Promise<User | null> {
    const { data, error } = await this.supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data.user;
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) throw error;
  }

  async getSession(): Promise<Session | null> {
    const { data: { session } } = await this.supabase.auth.getSession();
    return session;
  }

  async getUser(): Promise<User | null> {
    const { data: { user } } = await this.supabase.auth.getUser();
    return user;
  }

  getToken(): string | null {
    return this.token;
  }
}
