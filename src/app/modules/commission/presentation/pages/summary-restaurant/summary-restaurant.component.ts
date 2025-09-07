import { Component, computed, inject, ResourceStatus, signal } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { PayoutService } from '../../../domain/services/payout.service';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
    selector: 'app-summary-restaurant',
    imports: [
        MatPaginator,
        MatIcon,
        MatIconButton,
        MatTooltip,


        FormsModule,


        CurrencyPipe,
        DatePipe,
        MatProgressSpinner,
    ],
    templateUrl: './summary-restaurant.component.html',
    standalone: true,
    styleUrl: './summary-restaurant.component.scss',
})
export class SummaryRestaurantComponent {
    private readonly payoutService = inject(PayoutService);

    // Fix: Remove the asterisk from private readonly
    private readonly _restaurantData = signal<any[]>([]);
    readonly payoutSummariesResource = this.payoutService.payoutSummaries;

    // Loading states for individual actions
    private readonly _loadingActions = signal<Set<string>>(new Set());

    private readonly _currentPage = signal(0);
    private readonly _pageSize = signal(10);
    private readonly _searchTerm = signal('');
    private readonly _statusFilter = signal<string>('all');

    // Getters for signals
    restaurantData = this._restaurantData.asReadonly();
    currentPage = this._currentPage.asReadonly();
    pageSize = this._pageSize.asReadonly();

    // Two-way binding properties
    searchTerm = '';
    statusFilter = 'all';

    // Configuration
    readonly pageSizeOptions = [5, 10, 20];

    // Computed signal for filtered data based on resource data
    filteredData = computed(() => {
        // Get data from the resource instead of restaurantData signal
        const resourceData = this.payoutSummariesResource.value() ?? [];
        let filtered = resourceData;

        // Apply search filter
        if (this._searchTerm()) {
            const searchLower = this._searchTerm().toLowerCase();
            filtered = filtered.filter(restaurant =>
                restaurant.restaurantName?.toLowerCase().includes(searchLower)
            );
        }

        // Apply status filter
        if (this._statusFilter() !== 'all') {
            const isPaid = this._statusFilter() === 'paid';
            filtered = filtered.filter(restaurant => restaurant.paid === isPaid);
        }

        return filtered;
    });

    paginatedData = computed(() => {
        const startIndex = this.currentPage() * this.pageSize();
        const endIndex = startIndex + this.pageSize();
        return this.filteredData().slice(startIndex, endIndex);
    });

    // Check if resource has error
    hasResourceError = computed(() => {
        return this.payoutSummariesResource.status() === ResourceStatus.Error;
    });

    // Event handlers
    onPageChange(event: PageEvent): void {
        this._currentPage.set(event.pageIndex);
        this._pageSize.set(event.pageSize);
    }

    onSearchChange(): void {
        this._searchTerm.set(this.searchTerm);
        this._currentPage.set(0); // Reset to first page when searching
    }

    onFilterChange(): void {
        this._statusFilter.set(this.statusFilter);
        this._currentPage.set(0); // Reset to first page when filtering
    }

    onRefresh(): void {
        this.payoutService.refreshPayoutSummaries();
    }

    // Helper method for checking loading state of specific actions
    isActionLoading(restaurantId: any, action: string): boolean {
        return this._loadingActions().has(`${restaurantId}-${action}`);
    }

    // Helper method for tracking
    trackByPayoutId(index: number, restaurant: any): any {
        return restaurant.id || index;
    }

    // Action handlers
    async onApprovePayout(restaurant: any): Promise<void> {
        const actionKey = `${restaurant.id}-approve`;
        this._loadingActions.update(actions => new Set(actions).add(actionKey));

        try {
            await this.payoutService.markPayoutAsPaid(restaurant.id);
        } catch (error) {
            console.error('Error approving payout:', error);
            // Handle error (show toast, etc.)
        } finally {
            this._loadingActions.update(actions => {
                const newActions = new Set(actions);
                newActions.delete(actionKey);
                return newActions;
            });
        }
    }

    async onRejectPayout(restaurant: any): Promise<void> {
        const actionKey = `${restaurant.id}-reject`;
        this._loadingActions.update(actions => new Set(actions).add(actionKey));

        try {
            // Implement reject logic in service
            console.log('Rejecting payout for:', restaurant.id);
        } catch (error) {
            console.error('Error rejecting payout:', error);
        } finally {
            this._loadingActions.update(actions => {
                const newActions = new Set(actions);
                newActions.delete(actionKey);
                return newActions;
            });
        }
    }
}
