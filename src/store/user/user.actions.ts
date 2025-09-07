import { createAction, props } from '@ngrx/store';

export const login = createAction(
    '[Auth] Login',
    props<{ email: string; password: string }>()
);

export const loginSuccess = createAction(
    '[Auth] Login Success',
    props<{ token: string | null; refreshToken: string | null; role: string | null }>()
);

export const loginFailure = createAction(
    '[Auth] Login Failure',
    props<{ error: string }>()
);



// Logout Actions
export const logout = createAction('[Auth] Logout');

export const logoutSuccess = createAction('[Auth] Logout Success');

// API Logout Actions (separate from the existing logout)
export const apiLogout = createAction(
    '[Auth] API Logout',
    props<{ refreshToken: string }>()
);

export const apiLogoutSuccess = createAction('[Auth] API Logout Success');

export const apiLogoutFailure = createAction(
    '[Auth] API Logout Failure',
    props<{ error: string }>()
);

// Refresh Token Actions
export const refreshToken = createAction(
    '[Auth] Refresh Token',
    props<{ refreshToken: string }>()
);

export const refreshTokenSuccess = createAction(
    '[Auth] Refresh Token Success',
    props<{ token: string; refreshToken: string }>()
);

export const refreshTokenFailure = createAction(
    '[Auth] Refresh Token Failure',
    props<{ error: string }>()
);

// Auto Login (for app initialization)
export const autoLogin = createAction('[Auth] Auto Login');
// ADD THIS NEW ACTION
export const autoLoginComplete = createAction('[Auth] Auto Login Complete');

// Clear Error
export const clearError = createAction('[Auth] Clear Error');

// Set Loading
export const setLoading = createAction(
    '[Auth] Set Loading',
    props<{ loading: boolean }>()
);
export const forgotPassword = createAction(
    '[Auth] Forgot Password',
    props<{ email: string }>()
);

export const forgotPasswordSuccess = createAction(
    '[Auth] Forgot Password Success',
    props<{ message: string }>()
);

export const forgotPasswordFailure = createAction(
    '[Auth] Forgot Password Failure',
    props<{ error: string }>()
);

export const verifyResetCode = createAction(
    '[Auth] Verify Reset Code',
    props<{ email: string; code: string }>()
);

export const verifyResetCodeSuccess = createAction(
    '[Auth] Verify Reset Code Success',
    props<{ email: string; code: string }>()
);

export const verifyResetCodeFailure = createAction(
    '[Auth] Verify Reset Code Failure',
    props<{ error: string }>()
);
export const resetPassword = createAction(
    '[Auth] Reset Password',
    props<{ email: string; code: string; newPassword: string }>()
);

export const resetPasswordSuccess = createAction(
    '[Auth] Reset Password Success',
    props<{ message: string }>()
);

export const resetPasswordFailure = createAction(
    '[Auth] Reset Password Failure',
    props<{ error: string }>()
);
