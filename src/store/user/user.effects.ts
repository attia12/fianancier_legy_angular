import { Injectable, NgZone } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import { catchError, map } from 'rxjs/operators';
import { EMPTY, of, switchMap, tap } from 'rxjs';

import { AuthService } from '../../app/modules/auth/domain/services/auth.service';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as AuthActions from './user.actions';



@Injectable()
export class UserEffects {
    constructor(
        private actions$: Actions,
        private authService: AuthService,
        private store: Store,
        private router: Router
    ) {}

    // Login Effect
    login$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.login),
            switchMap(({ email, password }) =>
                this.authService.login({ email, password }).pipe(
                    map(response => {
                        console.log('Login response:', response); // Debug log

                        // Check if tokens are present
                        if (!response.token || !response.refreshToken) {
                            console.warn('Warning: Token or refreshToken is null in response');
                        }

                        // Check if role is exactly 'moderateur'
                        if (response.role !== 'FINANCIER') {
                            // Clear any stored tokens and return failure
                            this.clearTokens();
                            return AuthActions.loginFailure({
                                error: 'You don\'t have the permission'
                            });
                        }

                        // Store tokens in localStorage only if they exist
                        if (response.token && response.refreshToken) {
                            this.storeTokens(response.token, response.refreshToken);
                            // Store role if present
                            if (response.role) {
                                localStorage.setItem('role', response.role);
                            }
                        }

                        return AuthActions.loginSuccess({
                            token: response.token,
                            refreshToken: response.refreshToken,
                            role: response.role
                        });
                    }),
                    catchError(error => {
                        console.error('Login error:', error);
                        return of(AuthActions.loginFailure({
                            error: error.error?.message || 'Login failed'
                        }));
                    })
                )
            )
        )
    );

    // Login Success Effect
    loginSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.loginSuccess),
                tap(({ token, refreshToken }) => {
                    // Only navigate if we have valid tokens
                    if (token && refreshToken) {
                        this.router.navigate(['/dashboard']);
                    } else {
                        console.warn('Login successful but no valid tokens - not navigating');
                    }
                })
            ),
        { dispatch: false }
    );

    // Logout Effect
    logout$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logout),
            switchMap(() => {
                // Clear tokens from localStorage
                this.clearTokens();

                return of(AuthActions.logoutSuccess());
            })
        )
    );

    // Logout Success Effect
    logoutSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.logoutSuccess),
                tap(() => {
                    this.router.navigate(['/sign-in']);
                })
            ),
        { dispatch: false }
    );

    // Refresh Token Effect
    refreshToken$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.refreshToken),
            switchMap(({ refreshToken }) =>
                this.authService.refreshAccessToken(refreshToken).pipe(
                    map(response => {
                        // Update tokens in localStorage
                        this.storeTokens(response.token, response.refreshToken);

                        return AuthActions.refreshTokenSuccess({
                            token: response.token,
                            refreshToken: response.refreshToken
                        });
                    }),
                    catchError(error =>
                        of(AuthActions.refreshTokenFailure({
                            error: error.error?.message || 'Token refresh failed'
                        }))
                    )
                )
            )
        )
    );

    // Auto Login Effect
    autoLogin$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.autoLogin),
            switchMap(() => {
                const token = localStorage.getItem('token');
                const refreshToken = localStorage.getItem('refreshToken');
                const role = localStorage.getItem('role');

                if (token && refreshToken && role === 'FINANCIER') {
                    return of(AuthActions.loginSuccess({
                        token,
                        refreshToken,
                        role
                    }));
                }

                // If role is not 'FINANCIER', clear tokens
                if (role && role !== 'FINANCIER') {
                    this.clearTokens();
                }

                return of(AuthActions.autoLoginComplete());
            })
        )
    );
    // Token Refresh Failure Effect
    refreshTokenFailure$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.refreshTokenFailure),
                tap(() => {
                    this.clearTokens();
                    this.router.navigate(['/login']);
                })
            ),
        { dispatch: false }
    );

    private storeTokens(token: string | null, refreshToken: string | null): void {
        if (token) {
            localStorage.setItem('token', token);
        }
        if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken);
        }
    }

    private clearTokens(): void {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('role');
    }

    forgotPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.forgotPassword),
            switchMap(({ email }) =>
                this.authService.forgotPassword(email).pipe(
                    map(response => AuthActions.forgotPasswordSuccess({
                        message: response.message || 'Password reset email sent successfully'
                    })),
                    catchError(error => of(AuthActions.forgotPasswordFailure({
                        error: error.error?.message || 'Failed to send reset email'
                    })))
                )
            )
        )
    );

    verifyResetCode$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.verifyResetCode),
            switchMap(({ email, code }) =>
                this.authService.verifyResetCode(email, code).pipe(
                    map(response => {
                        if (response.valid) {
                            return AuthActions.verifyResetCodeSuccess({ email, code });
                        } else {
                            return AuthActions.verifyResetCodeFailure({
                                error: 'Invalid verification code'
                            });
                        }
                    }),
                    catchError(error => of(AuthActions.verifyResetCodeFailure({
                        error: error.error?.message || 'Code verification failed'
                    })))
                )
            )
        )
    );

// Navigate to reset password page after successful code verification
    verifyResetCodeSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.verifyResetCodeSuccess),
                tap(({ email, code }) => {
                    // Navigate with email and code as query parameters
                    this.router.navigate(['/reset-password'], {
                        queryParams: { email, code }
                    });
                })
            ),
        { dispatch: false }
    );

    // API Logout Effect - calls the logout API
    apiLogout$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.apiLogout),
            switchMap(({ refreshToken }) =>
                this.authService.logout(refreshToken).pipe(
                    map(() => {
                        // Clear tokens AFTER successful API call
                        this.clearTokens();
                        return AuthActions.apiLogoutSuccess();
                    }),
                    catchError(error => {
                        console.error('API Logout error:', error);
                        // Clear tokens even if API call fails
                        this.clearTokens();
                        return of(AuthActions.apiLogoutFailure({
                            error: error.error?.message || 'Logout failed'
                        }));
                    })
                )
            )
        )
    );
// API Logout Success Effect - redirect to sign-in
    apiLogoutSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.apiLogoutSuccess),
                tap(() => {
                    this.router.navigate(['/sign-in']);
                })
            ),
        { dispatch: false }
    );
    resetPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.resetPassword),
            switchMap(({ email, code, newPassword }) =>
                this.authService.resetPassword(email, code, newPassword).pipe(
                    map(response => {
                        return AuthActions.resetPasswordSuccess({
                            message: response.message || 'Password reset successfully'
                        });
                    }),
                    catchError(error => of(AuthActions.resetPasswordFailure({
                        error: error.error?.message || 'Password reset failed'
                    })))
                )
            )
        )
    );

// Navigate to sign-in after successful password reset
    resetPasswordSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(AuthActions.resetPasswordSuccess),
                tap(() => {
                    this.router.navigate(['/sign-in']);
                })
            ),
        { dispatch: false }
    );


}


