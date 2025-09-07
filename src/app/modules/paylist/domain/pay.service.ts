import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PayService {
    readonly baseUrl = `${environment.apiAuthUrl}moderateur/zones`;

    private _zones: BehaviorSubject<any[] | null> = new BehaviorSubject(null);
    private _drivers: BehaviorSubject<any[] | null> = new BehaviorSubject<any[] | null>(null);

    private _restaurants: BehaviorSubject<any[] | null> = new BehaviorSubject<any[] | null>(null);

  constructor(private _http: HttpClient) { }
    get zones$(): Observable<any[]>
    {
        return this._zones.asObservable();
    }
    get drivers$(): Observable<any[] | null> {
        return this._drivers.asObservable();
    }
    get restaurants$(): Observable<any[] | null> {
        return this._restaurants.asObservable();
    }
    getZones(): Observable<any[]>
    {
        return this._http.get(`${this.baseUrl}/get-all-zones`).pipe(
            tap((zones:any[]) =>
            {
                this._zones.next(zones);
            }),
        );
    }
    getDriversByZone(zoneId: string): Observable<any[]> {
        return this._http.get<any[]>(`${this.baseUrl}/${zoneId}/drivers`).pipe(
            tap((drivers: any[]) => {
                this._drivers.next(drivers);
            })
        );
    }
    getPayslip(deliveryPersonId: string, startDate: string, endDate: string): Observable<any> {
        const params = new HttpParams()
            .set('startDate', startDate)
            .set('endDate', endDate);

        return this._http.get<any>(`${environment.apiUrl}deliveries/payslip/${deliveryPersonId}`, { params });
    }







    getRestaurantsByZone(zoneId: string): Observable<any[]> {
        return this._http.get<any[]>(`${this.baseUrl}/${zoneId}/restaurants`).pipe(
            tap((restaurants: any[]) => {
                this._restaurants.next(restaurants);
            })
        );
    }


    getRestaurantPayslip(restaurantId: string): Observable<any> {


        return this._http.get<any>(`${environment.apiUrl}payouts/${restaurantId}/payslip`);
    }

}
