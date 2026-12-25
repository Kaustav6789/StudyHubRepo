import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Topic, TopicDraft } from '../../../core/models';
import { StudyStateService } from '../../../core/services/study-state.service';

export interface TopicDialogData {
  topic?: Topic;
  defaultModuleId?: number | null;
}

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

@Component({
  selector: 'app-topic-dialog',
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
    <h2 mat-dialog-title>{{ data.topic ? 'Edit topic' : 'New topic' }}</h2>
    <mat-dialog-content>
      <form class="dialog-form" [formGroup]="form" (ngSubmit)="submit()" id="topic-form">
        <mat-form-field appearance="outline">
          <mat-label>Module</mat-label>
          <mat-select formControlName="moduleId">
            @for (subject of study.tree(); track subject.id) {
              @if (subject.modules.length) {
                <mat-optgroup [label]="subject.name">
                  @for (module of subject.modules; track module.id) {
                    <mat-option [value]="module.id">{{ module.name }}</mat-option>
                  }
                </mat-optgroup>
              }
            }
          </mat-select>
          <mat-hint>Choose a different module to move this topic there.</mat-hint>
          @if (form.controls.moduleId.hasError('required')) {
            <mat-error>Choose a module</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" maxlength="100" />
          @if (form.controls.title.hasError('required')) {
            <mat-error>Title is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Short summary</mat-label>
          <textarea matInput formControlName="description" rows="2"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Study content</mat-label>
          <textarea matInput formControlName="content" rows="5"></textarea>
          <mat-hint>Basic HTML is supported, e.g. &lt;p&gt; and &lt;code&gt;.</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Learning objectives (one per line)</mat-label>
          <textarea matInput formControlName="objectives" rows="3"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Resources (one URL per line)</mat-label>
          <textarea matInput formControlName="resources" rows="2"></textarea>
        </mat-form-field>

        <mat-slide-toggle formControlName="active">Visible to students</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="submit" form="topic-form">Save</button>
    </mat-dialog-actions>
  `,
})
export class TopicDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<TopicDialogComponent, TopicDraft>);
  protected readonly data = inject<TopicDialogData>(MAT_DIALOG_DATA);
  protected readonly study = inject(StudyStateService);

  protected readonly form = this.fb.nonNullable.group({
    moduleId: [0, [Validators.required, Validators.min(1)]],
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
    content: [''],
    objectives: [''],
    resources: [''],
    active: [true],
  });

  ngOnInit(): void {
    const topic = this.data.topic;
    const defaultModuleId = this.data.defaultModuleId ?? this.study.modules()[0]?.id ?? 0;
    this.form.reset({
      moduleId: topic?.moduleId ?? defaultModuleId,
      title: topic?.title ?? '',
      description: topic?.description ?? '',
      content: topic?.content ?? '',
      objectives: topic?.objectives.join('\n') ?? '',
      resources: topic?.resources.join('\n') ?? '',
      active: topic?.active ?? true,
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.ref.close({
      moduleId: raw.moduleId,
      title: raw.title.trim(),
      description: raw.description.trim(),
      content: raw.content.trim(),
      objectives: splitLines(raw.objectives),
      resources: splitLines(raw.resources),
      active: raw.active,
    });
  }
}
