import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Spell, SpellFilter } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class SpellService {
  constructor(private api: ApiService) {}

  getSpells(filter?: SpellFilter): Observable<Spell[]> {
    const params: Record<string, string | number> = {};
    if (filter) {
      if (filter.classId !== undefined) params['class_id'] = filter.classId;
      if (filter.level !== undefined) params['level'] = filter.level;
      if (filter.school) params['school'] = filter.school;
      if (filter.search) params['search'] = filter.search;
    }
    return this.api.get<Spell[]>('/spells', params);
  }

  getSpell(id: number): Observable<Spell> {
    return this.api.get<Spell>(`/spells/${id}`);
  }
}
