import { Component, Input } from '@angular/core';
import { DecimalPipe, NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
export interface StatsCardData {
    title: string;
    value: number;
    icon: string;
    color: 'success' | 'warning' | 'error' | 'info' | 'primary';
    change?: {
        value: number;
        type: 'increase' | 'decrease';
    };
    subtitle?: string;
}
@Component({
    selector: 'app-stats-card-payment',
    imports: [
        NgClass,
        MatIcon,

        DecimalPipe,
    ],
    templateUrl: './stats-card-payment.component.html',
    standalone: true,
    styleUrl: './stats-card-payment.component.scss',
})
export class StatsCardPaymentComponent {
    @Input() data!: StatsCardData;
    @Input() maxValue: number = 100;

    getColorClasses() {
        const colorMap = {
            success: {
                icon: 'text-green-600',
                iconBg: 'bg-green-50 hover:bg-green-100',
                bgOpacity: 'bg-green-500',
                progress: 'bg-green-500'
            },
            warning: {
                icon: 'text-yellow-600',
                iconBg: 'bg-yellow-50 hover:bg-yellow-100',
                bgOpacity: 'bg-yellow-500',
                progress: 'bg-yellow-500'
            },
            error: {
                icon: 'text-red-600',
                iconBg: 'bg-red-50 hover:bg-red-100',
                bgOpacity: 'bg-red-500',
                progress: 'bg-red-500'
            },
            info: {
                icon: 'text-blue-600',
                iconBg: 'bg-blue-50 hover:bg-blue-100',
                bgOpacity: 'bg-blue-500',
                progress: 'bg-blue-500'
            },
            primary: {
                icon: 'text-purple-600',
                iconBg: 'bg-purple-50 hover:bg-purple-100',
                bgOpacity: 'bg-purple-500',
                progress: 'bg-purple-500'
            }
        };
        return colorMap[this.data.color];
    }

    getProgressWidth(): number {
        return Math.min((this.data.value / this.maxValue) * 100, 100);
    }

}
