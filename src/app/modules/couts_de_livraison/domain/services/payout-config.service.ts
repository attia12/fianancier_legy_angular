import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, shareReplay, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PayoutConfigService {

    // constructor(private http: HttpClient) { }
    //
    // getAllPayoutConfigs(): Observable<any[]> {
    //     return this.http.get<any[]>(`${environment.apiUrl}payout-config/get-all-payout-configurations`);
    // }
    //
    //
    //
    // updatePayoutConfig(id: string, config: any): Observable<any> {
    //     return this.http.put<any>(`${environment.apiUrl}payout-config/update-payout-config/${id}`, config);
    // }
    private configsCache: any[] | null = null;
    private configsSubject = new BehaviorSubject<any[]>([]);
    private lastFetchTime = 0;
    private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

    constructor(private http: HttpClient) { }

    getAllPayoutConfigs(forceRefresh: boolean = false): Observable<any[]> {
        const now = Date.now();
        const isCacheValid = this.configsCache &&
            !forceRefresh &&
            (now - this.lastFetchTime) < this.CACHE_DURATION;

        if (isCacheValid) {
            // Return cached data
            return of(this.configsCache);
        }

        // Fetch fresh data
        return this.http.get<any[]>(`${environment.apiUrl}payout-config/get-all-payout-configurations`)
            .pipe(
                tap(configs => {
                    this.configsCache = configs;
                    this.lastFetchTime = now;
                    this.configsSubject.next(configs);
                }),
                shareReplay(1)
            );
    }

    updatePayoutConfig(id: string, config: any): Observable<any> {
        return this.http.put<any>(`${environment.apiUrl}payout-config/update-payout-config/${id}`, config)
            .pipe(
                tap(updatedConfig => {
                    // Invalidate cache after successful update
                    this.invalidateCache();

                    // Optionally update the specific config in cache
                    if (this.configsCache) {
                        const index = this.configsCache.findIndex(c => c.id === id);
                        if (index !== -1) {
                            this.configsCache[index] = { ...this.configsCache[index], ...config };
                            this.configsSubject.next(this.configsCache);
                        }
                    }
                })
            );
    }

    // Method to manually invalidate cache
    invalidateCache(): void {
        this.configsCache = null;
        this.lastFetchTime = 0;
    }

    // Method to get cached configs as observable (for reactive updates)
    getConfigsObservable(): Observable<any[]> {
        return this.configsSubject.asObservable();
    }





}
