import { Injectable } from '@angular/core';
import { BehaviorSubject, finalize, Observable, tap } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';
import { DeliveryCost } from '../model/delivery-cost.model';

@Injectable({
  providedIn: 'root'
})
export class DeleveryCoutService {

    private _data: BehaviorSubject<DeliveryCost[]> = new BehaviorSubject(null);
    private _loading: BehaviorSubject<boolean> = new BehaviorSubject(false);


    constructor(private _httpClient: HttpClient)
    {
    }
    get data$(): Observable<DeliveryCost[]>
    {
        return this._data.asObservable();
    }
    get loading$(): Observable<boolean> {
        return this._loading.asObservable();
    }
    // getData(startDate?: string, endDate?: string)
    // {
    //     let finalStartDate = startDate;
    //     let finalEndDate = endDate;
    //
    //     if (!startDate || !endDate) {
    //         const today = new Date();
    //         const weekAgo = new Date(today);
    //         weekAgo.setDate(today.getDate() - 7);
    //
    //         // Format dates as ISO strings (or adjust format as needed by your API)
    //         finalStartDate = startDate || weekAgo.toISOString().split('T')[0]; // YYYY-MM-DD format
    //         finalEndDate = endDate || today.toISOString().split('T')[0]; // YYYY-MM-DD format
    //     }
    //     const params = new HttpParams()
    //         .set('startDate', finalStartDate)
    //         .set('endDate',  finalEndDate);
    //
    //     return this._httpClient.get(
    //         `${environment.apiUrl}driver-payout/weekly`,
    //         { params }
    //     ).pipe(
    //         tap((response: any[]) => {
    //             this._data.next(response);
    //         })
    //     );
    // }
    getData(startDate?: string, endDate?: string): Observable<any> {
        let finalStartDate = startDate;
        let finalEndDate = endDate;

        if (!startDate || !endDate) {
            const today = new Date();
            const weekAgo = new Date(today);
            weekAgo.setDate(today.getDate() - 7);

            finalStartDate = startDate || weekAgo.toISOString().split('T')[0];
            finalEndDate = endDate || today.toISOString().split('T')[0];
        }

        const params = new HttpParams()
            .set('startDate', finalStartDate)
            .set('endDate', finalEndDate);

        // Set loading to true
        this._loading.next(true);

        return this._httpClient.get(
            `${environment.apiUrl}driver-payout/weekly`,
            { params }
        ).pipe(
            tap((response: any[]) => {
                this._data.next(response);
            }),
            finalize(() => {
                // Set loading to false when request completes (success or error)
                this._loading.next(false);
            })
        );
    }

    /**
     * Export weekly payouts to PDF
     * @returns Observable<Blob>
     */
    exportWeeklyPayoutsToPdf(): Observable<Blob> {
        return this._httpClient.get(
            `${environment.apiUrl}driver-payout/export/pdf`,
            { responseType: 'blob' }
        );
    }


}
