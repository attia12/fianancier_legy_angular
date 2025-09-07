import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { retry, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const toastService = inject(ToastService);

    return next(req).pipe(
        retry(1), // Retry failed requests once
        catchError((error: HttpErrorResponse) => {
            handleError(error, toastService);
            return throwError(() => error);
        })
    );
};

function handleError(error: HttpErrorResponse, toastService: ToastService): void {
    let errorMessage: string;
    let errorTitle: string;

    if (error.error instanceof ErrorEvent) {
        // Client-side or network error
        errorMessage = 'Erreur de connexion. Veuillez vérifier votre connexion internet.';
        errorTitle = 'Erreur de connexion';
        console.error('Client-side error:', error.error.message);
    } else {
        // Server-side error
        switch (error.status) {
            case 0:
                errorMessage = 'Impossible de se connecter au serveur. Veuillez vérifier votre connexion internet.';
                errorTitle = 'Erreur de connexion';
                break;


            case 500:
                errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
                errorTitle = 'Erreur serveur';
                break;

            case 502:
                errorMessage = 'Serveur temporairement indisponible';
                errorTitle = 'Service indisponible';
                break;

            case 503:
                errorMessage = 'Service temporairement indisponible. Veuillez réessayer plus tard.';
                errorTitle = 'Service indisponible';
                break;

            case 504:
                errorMessage = 'Délai d\'attente dépassé';
                errorTitle = 'Timeout';
                break;

            default:
                if (error.status >= 500) {
                    errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
                    errorTitle = 'Erreur serveur';
                } else {
                    errorMessage = `Erreur HTTP ${error.status}: ${error.statusText || 'Erreur inconnue'}`;
                    errorTitle = 'Erreur';
                }
        }

        console.error(`HTTP Error ${error.status}:`, error);
    }

    // Show toast notification
    toastService.error(errorMessage, errorTitle);









}
