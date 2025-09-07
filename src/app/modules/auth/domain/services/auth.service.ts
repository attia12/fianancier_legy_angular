import { Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginResponse } from '../models/response/login-response';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private _http: HttpClient) { }

    refreshAccessToken(refreshToken: string): Observable<any> {
        return this._http.post(`${environment.apiAuthUrl}auth/refresh`, { refreshToken });
    }


    login(data: { email: string; password: string }) {
        return this._http.post<LoginResponse>(`${environment.apiAuthUrl}auth/login`, data);
    }
    logout(refreshToken: string): Observable<any> {
        return this._http.post(`${environment.apiAuthUrl}auth/logout`, { refreshToken });
    }
    forgotPassword(email: string, channel: string = 'email'): Observable<any> {
        return this._http.post(
            `${environment.apiAuthUrl}auth/request-reset`,
            { email, channel },{responseType:'text'}
        );
    }
    /**
     * Reset the user's password with verification code
     */
    resetPassword(email: string, code: string, newPassword: string): Observable<{ message: string }> {
        return this._http.post<{ message: string }>(
            `${environment.apiAuthUrl}auth/reset-password`,
            { email, code, newPassword }
        );
    }
    /**
     * Verify the reset code for a given email
     */
    verifyResetCode(email: string, code: string): Observable<{ valid: boolean }> {
        return this._http.post<{ valid: boolean }>(
            `${environment.apiAuthUrl}auth/verify-reset-code`,
            { email, code }
        );
    }
}
