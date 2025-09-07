import { Component, Inject, OnInit, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PayoutService } from '../../../domain/services/payout.service';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-payout-details-modal',
    imports: [
        MatButton,
        MatIcon,
        CurrencyPipe,
        MatIconButton,
        MatProgressSpinner,
        DatePipe,
    ],
    templateUrl: './payout-details-modal.component.html',
    standalone: true,
    styleUrl: './payout-details-modal.component.scss',
})
export class PayoutDetailsModalComponent implements OnInit {
    loading = signal(false);
    error = signal(false);
    payoutDetails = signal<any[]>([]);

    constructor(
        private dialogRef: MatDialogRef<PayoutDetailsModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { restaurantId: string },
        private payoutService: PayoutService
    ) {}

    ngOnInit() {
        this.loadPayoutDetails();
    }

    async loadPayoutDetails() {
        this.loading.set(true);
        this.error.set(false);

        try {
            const details = await this.payoutService.getPayoutHistoryForRestaurant(this.data.restaurantId);
            this.payoutDetails.set(details);
        } catch (err) {
            console.error('Error loading payout details:', err);
            this.error.set(true);
        } finally {
            this.loading.set(false);
        }
    }

    exportToPDF() {
        // Implement PDF export logic here
        console.log('Exporting to PDF...', this.payoutDetails());
    }

    close() {
        this.dialogRef.close();
    }

}
