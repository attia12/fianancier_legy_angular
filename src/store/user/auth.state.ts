

export interface AuthState {

    token: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
    role: string | null;
    forgotPasswordLoading: boolean;
    forgotPasswordSuccess: boolean;
    forgotPasswordMessage: string | null;
    resetEmail: string | null; // Store email for reset flow
    resetCode: string | null; // Store verified code
    resetPasswordLoading: boolean;
    resetPasswordSuccess: boolean;
    resetPasswordMessage: string | null;
}


export const initialAuthState: AuthState = {

    token: null,
    refreshToken: null,
    isAuthenticated: false,
    loading: true,
    error: null,
    role:  null,
    forgotPasswordLoading: false,
    forgotPasswordSuccess: false,
    forgotPasswordMessage: null,
    resetEmail: null,
    resetCode: null,
    resetPasswordLoading: false,
    resetPasswordSuccess: false,
    resetPasswordMessage: null,

};
