import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, take, tap } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { ChangePasswordRequest } from '../model/change-passaword.request';


@Injectable({
  providedIn: 'root'
})
export class UserService {
    private baseUrl = `${environment.url}users`;
    private _userProfile = new BehaviorSubject<any | null>(null);
    constructor(private _httpClient: HttpClient)
    {
    }
    getUserProfile(userId:string): Observable<any> {
        if (this._userProfile.value) {
            console.log('✅ Returning cached user profile', this._userProfile.value);
            return this._userProfile.pipe(take(1));
        }


        return this._httpClient.get(`${this.baseUrl}/moderateur/get-user-info/${userId}`).pipe(
            tap((profile) => this._userProfile.next(profile))
        );
    }
    get userProfile$(): Observable<any>
    {
        return this._userProfile.asObservable();
    }
    updateUserProfile(request: any): Observable<any> {
        return this._httpClient.put<any>(`${environment.url}financier/profile/update`, request).pipe(
            tap((updatedProfile) => {


                this._userProfile.next(updatedProfile);
            })
        );
    }
    changePassword(requestBody:ChangePasswordRequest): Observable<any> {
        return this._httpClient.put<any>(`${environment.url}auth/change-password`,requestBody);
    }
}
