
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { LoginPayload } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  token = signal<string | null>(localStorage.getItem('alpha_token'));
  roles = signal<string[]>(JSON.parse(localStorage.getItem('alpha_roles') || '[]'));

  constructor(private http: HttpClient) {}
  login(payload: LoginPayload) { return this.http.post(environment.apiBaseUrl + '/admin/login', payload, { responseType: 'text' }); }
  setAuth(jwt: string, roles: string[] = ['admin']) {
    this.token.set(jwt); localStorage.setItem('alpha_token', jwt);
    this.roles.set(roles); localStorage.setItem('alpha_roles', JSON.stringify(roles));
  }
  clear() { this.token.set(null); localStorage.removeItem('alpha_token'); this.roles.set([]); localStorage.removeItem('alpha_roles'); }
  hasAny(roleList?: string[]): boolean { if (!roleList?.length) return true; const set = new Set(this.roles()); return roleList.some(r => set.has(r)); }
}
