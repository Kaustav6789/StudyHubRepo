import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { SUBJECT_ICONS } from '../../../core/constants/ui.constants';
import { Subject, SubjectDraft } from '../../../core/models';

export interface SubjectDialogData {
  subject?: Subject;
}

@Component({
  selector: 'app-subject-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data.subject ? 'Edit subject' : 'New subject' }}</h2>
    <mat-dialog-content>
      <form class="dialog-form" [formGroup]="form" (ngSubmit)="submit()" id="subject-form">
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

        <mat-form-field appearance="outline">
          <mat-label>Icon</mat-label>
          <mat-select formControlName="icon">
            <mat-select-trigger>
              <mat-icon class="icon-preview">{{ form.controls.icon.value }}</mat-icon>
              <span>{{ form.controls.icon.value }}</span>
            </mat-select-trigger>
            @for (icon of icons; track icon) {
              <mat-option [value]="icon">
                <mat-icon>{{ icon }}</mat-icon>
                <span>{{ icon }}</span>
              </mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-slide-toggle formControlName="active">Visible to students</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="submit" form="subject-form">Save</button>
    </mat-dialog-actions>
  `,
  styles: `
    .icon-preview {
      vertical-align: middle;
      margin-right: 8px;
    }
  `,
})
export class SubjectDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<SubjectDialogComponent, SubjectDraft>);
  protected readonly data = inject<SubjectDialogData>(MAT_DIALOG_DATA);
  protected readonly icons = SUBJECT_ICONS;

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    description: [''],
    icon: ['menu_book'],
    active: [true],
  });

  ngOnInit(): void {
    const subject = this.data.subject;
    if (subject) {
      this.form.reset({
        name: subject.name,
        description: subject.description,
        icon: subject.icon,
        active: subject.active,
      });
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.ref.close({ ...raw, name: raw.name.trim(), description: raw.description.trim() });
  }
}
