import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Background } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class BackgroundService {
  constructor(private api: ApiService) {}

  getBackgrounds(): Observable<Background[]> {
    return this.api.get<Background[]>('/backgrounds');
  }

  getBackground(id: number): Observable<Background> {
    return this.api.get<Background>(`/backgrounds/${id}`);
  }
}
