import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CharacterClass, Spell } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class ClassService {
  constructor(private api: ApiService) {}

  getClasses(): Observable<CharacterClass[]> {
    return this.api.get<CharacterClass[]>('/classes');
  }

  getClass(id: number): Observable<CharacterClass> {
    return this.api.get<CharacterClass>(`/classes/${id}`);
  }

  getClassSpells(classId: number): Observable<Spell[]> {
    return this.api.get<Spell[]>(`/classes/${classId}/spells`);
  }
}
