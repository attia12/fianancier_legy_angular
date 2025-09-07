import { createReducer, on } from '@ngrx/store';
import { initialAuthState } from './auth.state';
import * as AuthActions from './user.actions';

export const authReducer = createReducer(
    initialAuthState,

    // Login
    on(AuthActions.login, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(AuthActions.loginSuccess, (state, { token, refreshToken, role }) => ({
        ...state,
        token,
        refreshToken,
        role,
        isAuthenticated: !!token, // Only authenticated if token exists
        loading: false,
        error: null
    })),

    on(AuthActions.loginFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
        isAuthenticated: false,
        token: null,
        refreshToken: null,
        role: null
    })),

    // Auto Login Complete - ADD THIS
    on(AuthActions.autoLoginComplete, (state) => ({
        ...state,
        loading: false
    })),

    // Logout
    on(AuthActions.logout, (state) => ({
        ...state,
        loading: true
    })),

    on(AuthActions.logoutSuccess, () => ({
        ...initialAuthState,
        loading: false // Set loading to false after logout
    })),

    // Refresh Token
    on(AuthActions.refreshToken, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(AuthActions.refreshTokenSuccess, (state, { token, refreshToken }) => ({
        ...state,
        token,
        refreshToken,
        loading: false,
        error: null
    })),

    on(AuthActions.refreshTokenFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error,
        isAuthenticated: false,
        token: null,
        refreshToken: null,
        role: null
    })),

    // Utility Actions
    on(AuthActions.clearError, (state) => ({
        ...state,
        error: null
    })),

    on(AuthActions.setLoading, (state, { loading }) => ({
        ...state,
        loading
    })),

    on(AuthActions.forgotPassword, (state) => ({
        ...state,
        forgotPasswordLoading: true,
        error: null,
        forgotPasswordSuccess: false,
        forgotPasswordMessage: null
    })),

    on(AuthActions.forgotPasswordSuccess, (state, { message }) => ({
        ...state,
        forgotPasswordLoading: false,
        forgotPasswordSuccess: true,
        forgotPasswordMessage: message
    })),

    on(AuthActions.forgotPasswordFailure, (state, { error }) => ({
        ...state,
        forgotPasswordLoading: false,
        error,
        forgotPasswordSuccess: false
    })),

    on(AuthActions.verifyResetCode, (state) => ({
        ...state,
        loading: true,
        error: null
    })),

    on(AuthActions.verifyResetCodeSuccess, (state, { email, code }) => ({
        ...state,
        loading: false,
        resetEmail: email,
        resetCode: code
    })),

    on(AuthActions.verifyResetCodeFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),
    on(AuthActions.apiLogout, (state) => ({
        ...state,
        loading: true
    })),

    on(AuthActions.apiLogoutSuccess, () => ({
        ...initialAuthState,
        loading: false
    })),

    on(AuthActions.apiLogoutFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),
    on(AuthActions.resetPassword, (state) => ({
        ...state,
        resetPasswordLoading: true,
        resetPasswordSuccess: false,
        error: null,
    })),

    on(AuthActions.resetPasswordSuccess, (state, { message }) => ({
        ...state,
        resetPasswordLoading: false,
        resetPasswordSuccess: true,
        resetPasswordMessage: message,
        error: null,
    })),

    on(AuthActions.resetPasswordFailure, (state, { error }) => ({
        ...state,
        resetPasswordLoading: false,
        resetPasswordSuccess: false,
        error,
    })),
);
