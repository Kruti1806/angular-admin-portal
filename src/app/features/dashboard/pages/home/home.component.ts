import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  of,
  switchMap,
  takeUntil
} from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { User } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { AddUserDialogComponent } from '../../components/add-user-dialog/add-user-dialog.component';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.Default
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly displayedColumns = ['name', 'email', 'phone', 'company', 'city', 'actions'];
  users: User[] = [];
  filteredUsers: User[] = [];
  isLoading = false;
  error = '';
  readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly usersService: UsersService,
    private readonly toastService: ToastService,
    private readonly cdr: ChangeDetectorRef,
    private readonly ngZone: NgZone,
    private readonly dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.setupSearch();
    this.fetchUsers();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private fetchUsers(): void {
    this.isLoading = true;
    this.error = '';
    
    this.usersService.getUsers().subscribe({
      next: (users) => {
        this.ngZone.run(() => {
          const safeUsers = Array.isArray(users) ? users : [];
          this.users = safeUsers;
          this.filteredUsers = safeUsers;
          this.isLoading = false;
          this.cdr.detectChanges(); 
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.error = 'Unable to load users. Please try again.';
          this.toastService.error(this.error);
          this.isLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((term) => {
          const searchTerm = term.trim();
          this.isLoading = true;
          this.cdr.detectChanges();

          if (!searchTerm) {
            this.isLoading = false;
            return of(this.users);
          }

          return this.usersService.getUsers(searchTerm).pipe(
            catchError(() => {
              this.error = 'Unable to filter users.';
              return of([]);
            }),
            finalize(() => {
              this.isLoading = false;
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((users) => {
        this.ngZone.run(() => {
          this.filteredUsers = Array.isArray(users) ? users : [];
          this.cdr.detectChanges();
        });
      });
  }

  logout(): void {
    this.authService.logout();
    this.toastService.success('Logged out successfully.');
    this.router.navigateByUrl('/auth/login');
  }

  openAddUserDialog(): void {
    const dialogRef = this.dialog.open(AddUserDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe((createdUser: User | undefined) => {
      if (createdUser) {
        this.ngZone.run(() => {
          this.users = [createdUser, ...this.users];
          this.filteredUsers = [createdUser, ...this.filteredUsers];
          this.cdr.detectChanges();
        });
      }
    });
  }

  editUser(user: User): void {
    const updatedName = window.prompt('Edit user name', user.name);
    if (!updatedName || updatedName.trim() === '' || updatedName === user.name) return;

    const updatedUser: User = { ...user, name: updatedName.trim() };
    this.usersService.updateUser(updatedUser).subscribe({
      next: (res) => {
        this.ngZone.run(() => {
          this.users = this.users.map(u => u.id === res.id ? res : u);
          this.filteredUsers = this.filteredUsers.map(u => u.id === res.id ? res : u);
          this.toastService.success('User updated.');
          this.cdr.detectChanges();
        });
      }
    });
  }

  deleteUser(user: User): void {
    if (!window.confirm(`Delete ${user.name}?`)) return;

    this.usersService.deleteUser(user.id).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.users = this.users.filter(u => u.id !== user.id);
          this.filteredUsers = this.filteredUsers.filter(u => u.id !== user.id);
          this.toastService.success('User deleted.');
          this.cdr.detectChanges();
        });
      }
    });
  }

  trackByUserId(_: number, user: User): number {
    return user.id;
  }
}