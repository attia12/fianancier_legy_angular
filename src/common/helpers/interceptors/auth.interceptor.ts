import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectRefreshToken, selectToken } from '../../../store/user/user.selectors';
import { catchError, from, of, switchMap, throwError, Observable, share, filter, take } from 'rxjs';
import { AuthService } from '../../../app/modules/auth/domain/services/auth.service';
import { refreshTokenSuccess, logout } from '../../../store/user/user.actions';
import { firstValueFrom } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';

// Shared refresh token observable to prevent multiple concurrent refresh calls
let refreshTokenInProgress: Observable<any> | null = null;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const store = inject(Store);
    const authService = inject(AuthService);
    const jwtHelper = new JwtHelperService();

    return from(
        (async () => {
            try {
                const token = await firstValueFrom(store.select(selectToken));
                const refreshToken = await firstValueFrom(store.select(selectRefreshToken));

                // Check if refresh token is expired
                if (refreshToken && jwtHelper.isTokenExpired(refreshToken)) {
                    console.log("Refresh token expired:", refreshToken);
                    store.dispatch(logout());
                    refreshTokenInProgress = null; // Reset on logout
                    return next(req);
                }

                // Add token to request if available
                if (token) {
                    req = req.clone({
                        setHeaders: {
                            Authorization: `Bearer ${token}`,
                        },
                    });
                }

                return next(req).pipe(
                    catchError((error) => {
                        // Handle 401/403 errors with token refresh
                        if ((error.status === 401) &&
                            refreshToken &&
                            !req.url.includes('/api/auth/refresh')) {

                            console.log("Token expired, attempting refresh...");

                            // If refresh is already in progress, wait for it
                            if (refreshTokenInProgress) {
                                console.log("Refresh already in progress, waiting...");
                                return refreshTokenInProgress.pipe(
                                    filter(response => response !== null), // Filter out null values
                                    take(1), // Take only the first emission
                                    switchMap((response: any) => {
                                        console.log("Using existing refresh result:", response);

                                        if (response && response.token) {
                                            // Retry original request with new token
                                            const retryRequest = req.clone({
                                                setHeaders: {
                                                    Authorization: `Bearer ${response.token}`,
                                                },
                                            });
                                            return next(retryRequest);
                                        } else {
                                            // If refresh failed, logout
                                            store.dispatch(logout());
                                            refreshTokenInProgress = null;
                                            return throwError(() => error);
                                        }
                                    }),
                                    catchError((refreshError) => {
                                        console.error("Failed to use existing refresh:", refreshError);
                                        refreshTokenInProgress = null;
                                        return throwError(() => refreshError);
                                    })
                                );
                            }

                            // Start new refresh token request
                            refreshTokenInProgress = authService.refreshAccessToken(refreshToken).pipe(
                                switchMap((response: any) => {
                                    const newToken = response.token;
                                    const newRefreshToken = response.refreshToken;

                                    console.log("Token refresh successful:", newToken);

                                    // Update store with new tokens using NgRx action
                                    store.dispatch(refreshTokenSuccess({
                                        token: newToken,
                                        refreshToken: newRefreshToken
                                    }));

                                    // Reset the shared observable
                                    refreshTokenInProgress = null;

                                    return of(response);
                                }),
                                catchError((refreshError) => {
                                    console.error("Refresh token failed:", refreshError);

                                    // Reset the shared observable
                                    refreshTokenInProgress = null;

                                    // If refresh token fails, logout user
                                    if (refreshError.status === 401 || refreshError.status === 403) {
                                        store.dispatch(logout());
                                    }

                                    return throwError(() => refreshError);
                                }),
                                share() // Share the observable to prevent multiple HTTP calls
                            );

                            // Return the refresh observable and retry the original request
                            return refreshTokenInProgress.pipe(
                                switchMap((response: any) => {
                                    if (response && response.token) {
                                        // Retry original request with new token
                                        const retryRequest = req.clone({
                                            setHeaders: {
                                                Authorization: `Bearer ${response.token}`,
                                            },
                                        });
                                        return next(retryRequest);
                                    } else {
                                        return throwError(() => error);
                                    }
                                })
                            );
                        }

                        // For other errors or when no refresh token available
                        return throwError(() => error);
                    })
                );
            } catch (err) {
                console.error("Error in auth interceptor:", err);
                return next(req);
            }
        })()
    ).pipe(switchMap(response => response));
};
