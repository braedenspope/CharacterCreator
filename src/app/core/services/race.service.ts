import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Race } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class RaceService {
  constructor(private api: ApiService) {}

  getRaces(): Observable<Race[]> {
    return this.api.get<Race[]>('/races');
  }

  getRace(id: number): Observable<Race> {
    return this.api.get<Race>(`/races/${id}`);
  }
}
