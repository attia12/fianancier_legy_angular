import { Component, ElementRef, inject, QueryList, ViewChildren, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';

import { FuseAlertType } from '../../../../@fuse/components/alert';
import { AuthService } from '../domain/services/auth.service';
import { Subject, take, takeUntil } from 'rxjs';
import { AuthFacade } from '../../../../store/user/auth.facade';
interface CodeDigit {
    value: string;
    hasError: boolean;
}

interface StatusMessage {
    show: boolean;
    text: string;
    type: string;
}
@Component({
    selector: 'auth-confirmation-required',
    templateUrl: './confirmation-required.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    styleUrls: ['./confirmation-required.component.scss'],
    imports: [RouterLink],
})
export class AuthConfirmationRequiredComponent {
    /**
     * Constructor
     */
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private authFacade = inject(AuthFacade); // Inject facade instead of service

    @ViewChildren('digitInput') digitInputs!: QueryList<ElementRef>;
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    email: string | null = null;
    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    showAlert: boolean = false;

    // Professional code input properties
    codeDigits: CodeDigit[] = Array(6).fill(null).map(() => ({ value: '', hasError: false }));
    statusMessage: StatusMessage = { show: false, text: '', type: '' };
    isVerifying: boolean = false;

    constructor() {
        this.email = this.route.snapshot.queryParamMap.get('email');

        // If not found in route, get from store
        if (!this.email) {
            this.authFacade.resetEmail$.pipe(take(1)).subscribe(resetEmail => {
                if (resetEmail) {
                    this.email = resetEmail;
                }
            });
        }

        console.log("Email retrieved:", this.email);
        this.setupSubscriptions();
    }

    private setupSubscriptions(): void {
        // Subscribe to loading state
        this.authFacade.loading$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(loading => {
                this.isVerifying = loading;
                if (loading) {
                    this.showStatusMessage('Verifying code<span class="loading-dots"><span></span><span></span><span></span></span>', '');
                }
            });

        // Subscribe to error state
        this.authFacade.error$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(error => {
                if (error) {
                    this.showStatusMessage('✗ ' + error, 'error');
                    this.setAllDigitsError();
                    this.alert = {
                        type: 'error',
                        message: error,
                    };
                    this.showAlert = true;

                    setTimeout(() => {
                        this.resetCode();
                    }, 2000);
                }
            });

        // Subscribe to reset email and code (indicates successful verification)
        this.authFacade.resetEmail$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(resetEmail => {
                if (resetEmail === this.email) {
                    // Code verification was successful
                    this.showStatusMessage('✓ Code verified successfully!', 'success');
                    this.codeDigits.forEach(digit => digit.hasError = false);

                    // Get the verified code and navigate
                    this.authFacade.resetCode$
                        .pipe(takeUntil(this._unsubscribeAll))
                        .subscribe(code => {
                            if (code) {
                                setTimeout(() => {
                                    this.router.navigate(['/reset-password'], {
                                        queryParams: { email: this.email, code: code },
                                    });
                                }, 1000);
                            }
                        });
                }
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    ngAfterViewInit(): void {
        // Focus first input after view initialization
        setTimeout(() => {
            if (this.digitInputs?.first) {
                this.digitInputs.first.nativeElement.focus();
            }
        }, 100);
    }

    onDigitInput(event: Event, index: number): void {
        const input = event.target as HTMLInputElement;
        const value = input.value;

        // Only allow numbers
        if (!/^\d*$/.test(value)) {
            input.value = this.codeDigits[index].value;
            return;
        }

        this.codeDigits[index].value = value;
        this.codeDigits[index].hasError = false;

        if (value && index < this.codeDigits.length - 1) {
            // Move to next input
            const nextInput = this.digitInputs.toArray()[index + 1];
            nextInput.nativeElement.focus();
        }

        // Call original method for compatibility
        this.onCodeChanged(this.getCurrentCode());
        this.checkCompletion();
    }

    onDigitKeydown(event: KeyboardEvent, index: number): void {
        const input = event.target as HTMLInputElement;

        // Handle backspace
        if (event.key === 'Backspace' && !input.value && index > 0) {
            const prevInput = this.digitInputs.toArray()[index - 1];
            prevInput.nativeElement.focus();
            this.codeDigits[index - 1].value = '';
        }

        // Handle arrow keys
        if (event.key === 'ArrowLeft' && index > 0) {
            const prevInput = this.digitInputs.toArray()[index - 1];
            prevInput.nativeElement.focus();
        }
        if (event.key === 'ArrowRight' && index < this.codeDigits.length - 1) {
            const nextInput = this.digitInputs.toArray()[index + 1];
            nextInput.nativeElement.focus();
        }
    }

    onPaste(event: ClipboardEvent, index: number): void {
        event.preventDefault();
        const paste = event.clipboardData?.getData('text') || '';
        const digits = paste.replace(/\D/g, '').slice(0, 6);

        digits.split('').forEach((digit, i) => {
            if (this.codeDigits[i]) {
                this.codeDigits[i].value = digit;
                this.codeDigits[i].hasError = false;
            }
        });

        // Update input values
        this.digitInputs.toArray().forEach((input, i) => {
            input.nativeElement.value = this.codeDigits[i].value;
        });

        this.onCodeChanged(this.getCurrentCode());
        this.checkCompletion();
    }

    onDigitFocus(index: number): void {
        this.clearErrors();
    }

    private getCurrentCode(): string {
        return this.codeDigits.map(digit => digit.value).join('');
    }

    private checkCompletion(): void {
        const code = this.getCurrentCode();

        if (code.length === 6) {
            this.verifyCodeWithAnimation(code);
        }
    }

    private verifyCodeWithAnimation(code: string): void {
        if (this.isVerifying) return;

        // Clear any previous errors
        this.authFacade.clearError();

        // Perform verification using NgRx
        this.performVerification(code);
    }

    private performVerification(code: string): void {
        if (!this.email) {
            this.showStatusMessage('✗ Email is missing, please restart the process.', 'error');
            this.setAllDigitsError();

            this.alert = {
                type: 'error',
                message: 'Email is missing, please restart the process.',
            };
            this.showAlert = true;
            return;
        }

        // Dispatch the verify action through the facade
        this.authFacade.verifyResetCode(this.email, code);
    }

    private showStatusMessage(text: string, type: string): void {
        this.statusMessage = { show: true, text, type };
    }

    private clearErrors(): void {
        this.codeDigits.forEach(digit => digit.hasError = false);
        this.statusMessage.show = false;
        this.showAlert = false;
        this.authFacade.clearError(); // Clear NgRx errors
    }

    private setAllDigitsError(): void {
        this.codeDigits.forEach(digit => digit.hasError = true);
    }

    private resetCode(): void {
        this.codeDigits.forEach(digit => {
            digit.value = '';
            digit.hasError = false;
        });

        // Update input values
        this.digitInputs.toArray().forEach(input => {
            input.nativeElement.value = '';
        });

        // Focus first input
        if (this.digitInputs?.first) {
            this.digitInputs.first.nativeElement.focus();
        }

        this.showAlert = false;
        this.statusMessage.show = false;
    }

    // Keep original methods for compatibility
    onCodeChanged(code: string): void {
        this.showAlert = false;
    }

}
