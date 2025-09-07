import {
    ChangeDetectionStrategy,
    Component,
    computed,
    OnDestroy,
    OnInit,
    signal,
    ViewEncapsulation,
} from '@angular/core';
import { PaymentCalendarComponent } from './presentation/components/payment-calendar/payment-calendar.component';

import { PaymentMethodsComponent } from './presentation/components/payment-methods/payment-methods.component';
import {
    StatsCardData,
    StatsCardPaymentComponent,
} from './presentation/components/stats-card-payment/stats-card-payment.component';
import { PaymentService } from './domain/services/payment.service';
import { PaymentStatus } from './domain/model/payment';
import { Subscription } from 'rxjs';


@Component({
    selector: 'app-payments',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        PaymentCalendarComponent,
        StatsCardPaymentComponent,
        // PaymentMethodsComponent,


    ],
    templateUrl: './payments.component.html',
    styleUrl: './payments.component.scss',

    standalone: true,
})
export class PaymentsComponent implements OnInit , OnDestroy {
    private subscription = new Subscription();

    // Signal to store all payments
    payments = signal<any[]>([]);

    // Computed signal for payment statistics
    paymentStats = computed(() => {
        const allPayments = this.payments();

        const stats = {
            completed: 0,
            recurring: 0,
            pending: 0,
            canceled: 0
        };

        allPayments.forEach(payment => {
            switch (payment.status) {
                case PaymentStatus.COMPLETED:
                case 'COMPLETED':
                    stats.completed++;
                    break;
                case PaymentStatus.PENDING:
                case 'PENDING':
                    stats.pending++;
                    break;
                case PaymentStatus.CANCELED:
                case 'CANCELED':
                    stats.canceled++;
                    break;
            }

            // Count recurring payments
            if (payment.recurring) {
                stats.recurring++;
            }
        });

        return stats;
    });

    // Computed signal for stats data
    statsData = computed(() => {
        const data = this.paymentStats();
        const totalPayments = this.payments().length;

        return [
            {
                title: 'Paiements Terminés',
                value: data.completed || 0,
                icon: 'check_circle',
                color: 'success' as const,
                subtitle: 'Paiements réussis',
                change: {
                    value: this.calculateChangePercentage(data.completed, totalPayments),
                    type: 'increase' as const
                }
            },
            {
                title: 'Paiements Récurrents',
                value: data.recurring || 0,
                icon: 'repeat',
                color: 'primary' as const,
                subtitle: 'Abonnements actifs',
                change: {
                    value: this.calculateChangePercentage(data.recurring, totalPayments),
                    type: 'increase' as const
                }
            },
            {
                title: 'Paiements en Attente',
                value: data.pending || 0,
                icon: 'schedule',
                color: 'warning' as const,
                subtitle: 'À traiter',
                change: {
                    value: this.calculateChangePercentage(data.pending, totalPayments),
                    type: data.pending > 0 ? 'increase' as const : 'decrease' as const
                }
            },
            {
                title: 'Paiements Annulés',
                value: data.canceled || 0,
                icon: 'cancel',
                color: 'error' as const,
                subtitle: 'Échecs & annulations',
                change: {
                    value: this.calculateChangePercentage(data.canceled, totalPayments),
                    type: 'decrease' as const
                }
            }
        ];
    });

    // Computed signal for max value
    maxValue = computed(() => {
        const stats = this.statsData();
        return Math.max(...stats.map(stat => stat.value)) || 100;
    });

    constructor(private paymentService: PaymentService) {}

    ngOnInit() {
        this.loadPaymentData();
    }

    ngOnDestroy() {
        this.subscription.unsubscribe();
    }

    private loadPaymentData() {
        // Subscribe to the same data source as the calendar
        const paymentSub = this.paymentService.data$.subscribe((payments: any[]) => {
            this.payments.set(payments);
        });

        this.subscription.add(paymentSub);

        // If you need to trigger initial load (uncomment if needed)
        // this.paymentService.getData().subscribe();
    }

    private calculateChangePercentage(value: number, total: number): number {
        if (total === 0) return 0;
        return Math.round((value / total) * 100);
    }



    trackByFn = (index: number, item: StatsCardData): string => {
        return item.title;
    };

    getMaxValue(): number {
        return this.maxValue();
    }

}
