import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LoaderService } from '../../../core/services/loader.service';

@Component({
  selector: 'app-global-spinner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './global-spinner.component.html',
  styleUrl: './global-spinner.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GlobalSpinnerComponent {
  readonly isLoading$;

  constructor(private readonly loaderService: LoaderService) {
    this.isLoading$ = this.loaderService.loading$;
  }
}
