import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.state';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectToken = createSelector(
    selectAuthState,
    (state: AuthState) => state.token
);

export const selectRefreshToken = createSelector(
    selectAuthState,
    (state: AuthState) => state.refreshToken
);

export const selectRole = createSelector(
    selectAuthState,
    (state: AuthState) => state.role
);

export const selectIsAuthenticated = createSelector(
    selectAuthState,
    (state: AuthState) => state.isAuthenticated
);

export const selectAuthLoading = createSelector(
    selectAuthState,
    (state: AuthState) => state.loading
);

export const selectAuthError = createSelector(
    selectAuthState,
    (state: AuthState) => state.error
);

export const selectIsLoggedIn = createSelector(
    selectIsAuthenticated,
    selectToken,
    (isAuthenticated, token) => isAuthenticated && !!token
);

export const selectHasValidTokens = createSelector(
    selectToken,
    selectRefreshToken,
    (token, refreshToken) => !!token && !!refreshToken
);
export const selectForgotPasswordLoading = createSelector(
    selectAuthState,
    (state: AuthState) => state.forgotPasswordLoading
);

export const selectForgotPasswordSuccess = createSelector(
    selectAuthState,
    (state: AuthState) => state.forgotPasswordSuccess
);

export const selectForgotPasswordMessage = createSelector(
    selectAuthState,
    (state: AuthState) => state.forgotPasswordMessage
);

export const selectResetEmail = createSelector(
    selectAuthState,
    (state: AuthState) => state.resetEmail
);

export const selectResetCode = createSelector(
    selectAuthState,
    (state: AuthState) => state.resetCode
);
export const selectResetPasswordLoading = createSelector(
    selectAuthState,
    (state: AuthState) => state.resetPasswordLoading
);

export const selectResetPasswordSuccess = createSelector(
    selectAuthState,
    (state: AuthState) => state.resetPasswordSuccess
);

export const selectResetPasswordMessage = createSelector(
    selectAuthState,
    (state: AuthState) => state.resetPasswordMessage
);
