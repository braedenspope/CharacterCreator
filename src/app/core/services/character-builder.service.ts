import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CharacterCreate } from '../models/character.model';

@Injectable({ providedIn: 'root' })
export class CharacterBuilderService {
  private readonly totalSteps = 8;

  private characterSubject = new BehaviorSubject<Partial<CharacterCreate>>({});
  private currentStepSubject = new BehaviorSubject<number>(1);

  character$: Observable<Partial<CharacterCreate>> = this.characterSubject.asObservable();
  currentStep$: Observable<number> = this.currentStepSubject.asObservable();

  getCharacter(): Partial<CharacterCreate> {
    return this.characterSubject.getValue();
  }

  patchCharacter(partial: Partial<CharacterCreate>): void {
    const current = this.characterSubject.getValue();
    this.characterSubject.next({ ...current, ...partial });
  }

  resetCharacter(): void {
    this.characterSubject.next({});
    this.currentStepSubject.next(1);
  }

  getCurrentStep(): number {
    return this.currentStepSubject.getValue();
  }

  setStep(step: number): void {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStepSubject.next(step);
    }
  }

  nextStep(): void {
    const current = this.currentStepSubject.getValue();
    this.setStep(current + 1);
  }

  prevStep(): void {
    const current = this.currentStepSubject.getValue();
    this.setStep(current - 1);
  }

  getBuiltCharacter(): CharacterCreate {
    return this.characterSubject.getValue() as CharacterCreate;
  }
}
