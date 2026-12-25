import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Module, ModuleDraft } from '../../../core/models';
import { StudyStateService } from '../../../core/services/study-state.service';

export interface ModuleDialogData {
  module?: Module;
  defaultSubjectId?: number | null;
}

@Component({
  selector: 'app-module-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data.module ? 'Edit module' : 'New module' }}</h2>
    <mat-dialog-content>
      <form class="dialog-form" [formGroup]="form" (ngSubmit)="submit()" id="module-form">
        <mat-form-field appearance="outline">
          <mat-label>Subject</mat-label>
          <mat-select formControlName="subjectId">
            @for (subject of study.subjects(); track subject.id) {
              <mat-option [value]="subject.id">{{ subject.name }}</mat-option>
            }
          </mat-select>
          @if (form.controls.subjectId.hasError('required')) {
            <mat-error>Choose a subject</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" maxlength="80" />
          @if (form.controls.name.hasError('required')) {
            <mat-error>Name is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>

        <mat-slide-toggle formControlName="active">Visible to students</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="submit" form="module-form">Save</button>
    </mat-dialog-actions>
  `,
})
export class ModuleDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<ModuleDialogComponent, ModuleDraft>);
  protected readonly data = inject<ModuleDialogData>(MAT_DIALOG_DATA);
  protected readonly study = inject(StudyStateService);

  protected readonly form = this.fb.nonNullable.group({
    subjectId: [0, [Validators.required, Validators.min(1)]],
    name: ['', [Validators.required, Validators.maxLength(80)]],
    description: [''],
    active: [true],
  });

  ngOnInit(): void {
    const module = this.data.module;
    const defaultSubjectId = this.data.defaultSubjectId ?? this.study.subjects()[0]?.id ?? 0;
    this.form.reset({
      subjectId: module?.subjectId ?? defaultSubjectId,
      name: module?.name ?? '',
      description: module?.description ?? '',
      active: module?.active ?? true,
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.ref.close({
      subjectId: raw.subjectId,
      name: raw.name.trim(),
      description: raw.description.trim(),
      resources: this.data.module?.resources ?? [],
      active: raw.active,
    });
  }
}
