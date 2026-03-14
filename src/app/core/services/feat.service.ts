import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Feat } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class FeatService {
  constructor(private api: ApiService) {}

  getFeats(): Observable<Feat[]> {
    return this.api.get<Feat[]>('/feats');
  }

  getFeat(id: number): Observable<Feat> {
    return this.api.get<Feat>(`/feats/${id}`);
  }
}
