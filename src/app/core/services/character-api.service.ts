import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  CharacterCreate,
  CharacterUpdate,
  CharacterResponse,
  Roll20Export,
} from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class CharacterApiService {
  constructor(private api: ApiService) {}

  create(dto: CharacterCreate): Observable<CharacterResponse> {
    return this.api.post<CharacterResponse>('/characters', dto);
  }

  getById(id: number): Observable<CharacterResponse> {
    return this.api.get<CharacterResponse>(`/characters/${id}`);
  }

  getAll(): Observable<CharacterResponse[]> {
    return this.api.get<CharacterResponse[]>('/characters');
  }

  update(id: number, dto: CharacterUpdate): Observable<CharacterResponse> {
    return this.api.put<CharacterResponse>(`/characters/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/characters/${id}`);
  }

  exportRoll20(id: number, email?: string): Observable<Roll20Export> {
    const params: Record<string, string> = {};
    if (email) {
      params['email'] = email;
    }
    return this.api.get<Roll20Export>(`/characters/${id}/export/roll20`, params);
  }
}
