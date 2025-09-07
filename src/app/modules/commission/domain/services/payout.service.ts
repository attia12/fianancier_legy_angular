import { inject, Injectable, resource, ResourceRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PayoutService {

    private readonly http = inject(HttpClient);
    private readonly baseUrl = `${environment.apiUrl}`;


    private readonly payoutSummariesResource: ResourceRef<any[]> = resource({
        loader: () => this.http.get<any[]>(`${this.baseUrl}payouts/summary`).toPromise()
    });
    refreshPayoutSummaries(): void {
        this.payoutSummariesResource.reload();
    }

    // Getter for the resource
    get payoutSummaries() {
        return this.payoutSummariesResource;
    }



    async markPayoutAsPaid(payoutId: string): Promise<void> {
        try {
            await this.http.patch(`${this.baseUrl}payouts/${payoutId}/mark-paid`, {}).toPromise();

            // Update the local data without reloading the entire resource
            const currentData = this.payoutSummariesResource.value();
            if (currentData) {
                const updatedData = currentData.map(payout =>
                    payout.id === payoutId
                        ? { ...payout, paid: true, payoutDate: new Date().toISOString() }
                        : payout
                );

                // Update the resource with new data
                this.payoutSummariesResource.set(updatedData);
            }
        } catch (error) {
            // Re-throw error to handle it in component
            throw error;
        }
    }
    async getPayoutHistoryForRestaurant(restaurantId: string): Promise<any[]> {
        try {
            const response = await this.http.get<any[]>(`${this.baseUrl}payouts/restaurant/${restaurantId}`).toPromise();
            return response || [];
        } catch (error) {
            console.error('Error fetching payout history:', error);
            throw error;
        }
    }
}
