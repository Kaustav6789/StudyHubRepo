import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NewUser, Role, User } from '../../../core/models';

export interface UserDialogData {
  user?: User;
  /** True when editing the signed-in administrator: own role/status can't be changed here. */
  currentUserId: number | null;
}

@Component({
  selector: 'app-user-dialog',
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
    <h2 mat-dialog-title>{{ data.user ? 'Edit user' : 'New user' }}</h2>
    <mat-dialog-content>
      <form class="dialog-form" [formGroup]="form" (ngSubmit)="submit()" id="user-form">
        <mat-form-field appearance="outline">
          <mat-label>Full name</mat-label>
          <input matInput formControlName="fullName" />
          @if (form.controls.fullName.hasError('required')) {
            <mat-error>Full name is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Username</mat-label>
          <input matInput formControlName="username" autocomplete="off" />
          @if (form.controls.username.hasError('required')) {
            <mat-error>Username is required</mat-error>
          } @else if (form.controls.username.hasError('minlength')) {
            <mat-error>At least 3 characters</mat-error>
          } @else if (form.controls.username.hasError('pattern')) {
            <mat-error>Only letters, numbers, dots, dashes or underscores</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Email</mat-label>
          <input matInput type="email" formControlName="email" />
          @if (form.controls.email.hasError('required')) {
            <mat-error>Email is required</mat-error>
          } @else if (form.controls.email.hasError('email')) {
            <mat-error>Enter a valid email address</mat-error>
          }
        </mat-form-field>

        @if (!data.user) {
          <mat-form-field appearance="outline">
            <mat-label>Initial password</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" />
            <mat-hint>Defaults to changeme123 if left blank.</mat-hint>
            @if (form.controls.password.hasError('minlength')) {
              <mat-error>At least 6 characters</mat-error>
            }
          </mat-form-field>
        }

        <mat-form-field appearance="outline">
          <mat-label>Role</mat-label>
          <mat-select formControlName="role">
            @for (role of roles; track role) {
              <mat-option [value]="role">{{ role }}</mat-option>
            }
          </mat-select>
        </mat-form-field>

        <mat-slide-toggle formControlName="active">Account enabled</mat-slide-toggle>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="submit" form="user-form">Save</button>
    </mat-dialog-actions>
  `,
})
export class UserDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly ref = inject(MatDialogRef<UserDialogComponent, NewUser>);
  protected readonly data = inject<UserDialogData>(MAT_DIALOG_DATA);
  protected readonly roles: Role[] = ['Admin', 'Student'];

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    username: [
      '',
      [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z0-9._-]+$/)],
    ],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.minLength(6)],
    role: ['Student' as Role],
    active: [true],
  });

  ngOnInit(): void {
    const user = this.data.user;
    if (user) {
      this.form.reset({
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        active: user.active,
      });
      if (user.id === this.data.currentUserId) {
        this.form.controls.role.disable();
        this.form.controls.active.disable();
      }
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.ref.close({
      fullName: raw.fullName.trim(),
      username: raw.username.trim(),
      email: raw.email.trim(),
      role: raw.role,
      active: raw.active,
      ...(this.data.user ? {} : { password: raw.password }),
    });
  }
}
