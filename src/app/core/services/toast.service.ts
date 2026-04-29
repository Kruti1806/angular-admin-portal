import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  private readonly defaultDurationMs = 3000;
  private nextId = 1;
  private readonly toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  success(message: string, durationMs = this.defaultDurationMs): void {
    this.show(message, 'success', durationMs);
  }

  error(message: string, durationMs = this.defaultDurationMs): void {
    this.show(message, 'error', durationMs);
  }

  remove(id: number): void {
    const filtered = this.toastsSubject.value.filter((toast) => toast.id !== id);
    this.toastsSubject.next(filtered);
  }

  private show(message: string, type: ToastType, durationMs: number): void {
    const toast: ToastMessage = {
      id: this.nextId++,
      message,
      type
    };

    this.toastsSubject.next([...this.toastsSubject.value, toast]);
    if (isPlatformBrowser(this.platformId)) {
      window.setTimeout(() => this.remove(toast.id), durationMs);
    }
  }
}
