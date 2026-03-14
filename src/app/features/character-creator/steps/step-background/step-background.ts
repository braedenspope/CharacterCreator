import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { Subject, takeUntil } from 'rxjs';

import { CharacterBuilderService } from '../../../../core/services/character-builder.service';
import { BackgroundService } from '../../../../core/services/background.service';
import { Background } from '../../../../core/models/character.model';

interface TraitTable {
  label: string;
  formKey: string;
  options: string[];
}

@Component({
  selector: 'app-step-background',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
  ],
  templateUrl: './step-background.html',
  styleUrl: './step-background.scss',
})
export class StepBackground implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly builderService = inject(CharacterBuilderService);
  private readonly backgroundService = inject(BackgroundService);
  private readonly destroy$ = new Subject<void>();

  form!: FormGroup;
  background = signal<Background | null>(null);
  useCustom = signal<Record<string, boolean>>({
    personalityTraits: false,
    ideals: false,
    bonds: false,
    flaws: false,
  });

  // Generic trait tables - these represent default options
  // In a real app, these would come from the backend per background
  readonly personalityTraits = [
    'I idolize a particular hero and constantly refer to their deeds.',
    'I can find common ground between the fiercest enemies.',
    'I see omens in every event and action.',
    'Nothing can shake my optimistic attitude.',
    'I quote sacred texts and proverbs in almost every situation.',
    'I am tolerant of other faiths and respect others\' worship.',
    'I\'ve enjoyed fine food and action among my peers.',
    'I\'ve spent so long isolated that I rarely speak.',
  ];

  readonly ideals = [
    'Greater Good. Our lot is to lay down our lives in defense of others.',
    'Tradition. Ancient traditions must be preserved and upheld.',
    'Power. I hope to one day rise to a position of power.',
    'Faith. I trust that my deity will guide my actions.',
    'Logic. Emotions must not cloud our thinking.',
    'Free Thinking. Inquiry and curiosity are the pillars of progress.',
  ];

  readonly bondOptions = [
    'I would die to recover an ancient relic that was lost long ago.',
    'I will someday get revenge on the corrupt forces that destroyed my home.',
    'I owe my life to someone who took me in when my parents died.',
    'Everything I do is for the common people.',
    'I will do anything to protect the place where I grew up.',
    'I seek to preserve a sacred text that my enemies seek to destroy.',
  ];

  readonly flawOptions = [
    'I judge others harshly, and myself even more severely.',
    'I put too much trust in those who wield power.',
    'I am inflexible in my thinking.',
    'I am suspicious of strangers.',
    'Once I pick a goal, I become obsessed with it.',
    'I\'m convinced of the significance of my destiny.',
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      personalityTraits: [''],
      ideals: [''],
      bonds: [''],
      flaws: [''],
      customPersonalityTraits: [''],
      customIdeals: [''],
      customBonds: [''],
      customFlaws: [''],
    });

    const character = this.builderService.getCharacter();
    if (character?.backgroundId) {
      this.backgroundService.getBackground(character.backgroundId)
        .pipe(takeUntil(this.destroy$))
        .subscribe((bg) => this.background.set(bg));
    }

    if (character) {
      this.form.patchValue({
        personalityTraits: character.personalityTraits ?? '',
        ideals: character.ideals ?? '',
        bonds: character.bonds ?? '',
        flaws: character.flaws ?? '',
      }, { emitEvent: false });
    }

    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.patchBuilder());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleCustom(field: string): void {
    this.useCustom.update((current) => ({
      ...current,
      [field]: !current[field],
    }));
  }

  randomize(): void {
    const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    this.form.patchValue({
      personalityTraits: pick(this.personalityTraits),
      ideals: pick(this.ideals),
      bonds: pick(this.bondOptions),
      flaws: pick(this.flawOptions),
    });
    this.useCustom.set({
      personalityTraits: false,
      ideals: false,
      bonds: false,
      flaws: false,
    });
  }

  private patchBuilder(): void {
    const v = this.form.value;
    const custom = this.useCustom();
    this.builderService.patchCharacter({
      personalityTraits: custom['personalityTraits'] ? v.customPersonalityTraits : v.personalityTraits,
      ideals: custom['ideals'] ? v.customIdeals : v.ideals,
      bonds: custom['bonds'] ? v.customBonds : v.bonds,
      flaws: custom['flaws'] ? v.customFlaws : v.flaws,
    });
  }

  onPrev(): void {
    this.builderService.prevStep();
  }

  onNext(): void {
    this.patchBuilder();
    this.builderService.nextStep();
  }
}
