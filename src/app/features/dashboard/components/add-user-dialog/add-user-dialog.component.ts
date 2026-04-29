import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { UsersService } from '../../services/users.service';
import { ToastService } from '../../../../core/services/toast.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-add-user-dialog',
  templateUrl: './add-user-dialog.component.html',
  styleUrls: ['./add-user-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false
})
export class AddUserDialogComponent {
  readonly form;
  isSaving = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly usersService: UsersService,
    private readonly toastService: ToastService,
    private readonly dialogRef: MatDialogRef<AddUserDialogComponent>
  ) {
    this.form = this.fb.nonNullable.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.minLength(8)]],
      company: ['', [Validators.required, Validators.minLength(2)]],
      city: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formValue = this.form.getRawValue();

    const payload: User = {
      id: Math.floor(Math.random() * 10000),
      name: formValue.name.trim(),
      username: formValue.email.split('@')[0],
      email: formValue.email.trim(),
      phone: formValue.phone.trim(),
      website: '',
      company: { name: formValue.company.trim() },
      address: { city: formValue.city.trim() }
    };

    this.usersService.addUser(payload)
      .pipe(finalize(() => this.isSaving = false))
      .subscribe({
        next: (createdUser) => {
          this.toastService.success(`${createdUser.name} added successfully.`);
          this.dialogRef.close(createdUser);
        },
        error: () => {
          this.toastService.error('Failed to add user.');
        }
      });
  }
}
