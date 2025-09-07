import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as AuthActions from './user.actions';
import * as AuthSelectors from './user.selectors';

@Injectable({
    providedIn: 'root'
})
export class AuthFacade {

    // Selectors
    token$ = this.store.select(AuthSelectors.selectToken);
    refreshToken$ = this.store.select(AuthSelectors.selectRefreshToken);
    role$ = this.store.select(AuthSelectors.selectRole);
    isAuthenticated$ = this.store.select(AuthSelectors.selectIsAuthenticated);
    loading$ = this.store.select(AuthSelectors.selectAuthLoading);
    error$ = this.store.select(AuthSelectors.selectAuthError);
    isLoggedIn$ = this.store.select(AuthSelectors.selectIsLoggedIn);
    hasValidTokens$ = this.store.select(AuthSelectors.selectHasValidTokens);
    forgotPasswordLoading$ = this.store.select(AuthSelectors.selectForgotPasswordLoading);
    forgotPasswordSuccess$ = this.store.select(AuthSelectors.selectForgotPasswordSuccess);
    forgotPasswordMessage$ = this.store.select(AuthSelectors.selectForgotPasswordMessage);
    resetEmail$ = this.store.select(AuthSelectors.selectResetEmail);
    resetCode$ = this.store.select(AuthSelectors.selectResetCode);
     resetPasswordLoading$ = this.store.select(AuthSelectors.selectResetPasswordLoading);
 resetPasswordSuccess$ = this.store.select(AuthSelectors.selectResetPasswordSuccess);
 resetPasswordMessage$ = this.store.select(AuthSelectors.selectResetPasswordMessage);


    constructor(private store: Store) {}

    // Actions
    login(email: string, password: string): void {
        this.store.dispatch(AuthActions.login({ email, password }));
    }

    logout(): void {
        this.store.dispatch(AuthActions.logout());
    }

    refreshToken(refreshToken: string): void {
        this.store.dispatch(AuthActions.refreshToken({ refreshToken }));
    }

    autoLogin(): void {
        this.store.dispatch(AuthActions.autoLogin());
    }

    clearError(): void {
        this.store.dispatch(AuthActions.clearError());
    }
    forgotPassword(email: string): void {
        this.store.dispatch(AuthActions.forgotPassword({ email }));
    }

    verifyResetCode(email: string, code: string): void {
        this.store.dispatch(AuthActions.verifyResetCode({ email, code }));
    }
    apiLogout(): void {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            this.store.dispatch(AuthActions.apiLogout({ refreshToken }));
        }
    }
    resetPassword(email: string, code: string, newPassword: string): void {
        this.store.dispatch(AuthActions.resetPassword({ email, code, newPassword }));
    }
}
