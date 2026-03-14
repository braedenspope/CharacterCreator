import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Equipment } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class EquipmentService {
  constructor(private api: ApiService) {}

  getEquipment(): Observable<Equipment[]> {
    return this.api.get<Equipment[]>('/equipment');
  }

  getEquipmentById(id: number): Observable<Equipment> {
    return this.api.get<Equipment>(`/equipment/${id}`);
  }
}
