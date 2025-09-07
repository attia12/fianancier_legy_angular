import {
    ChangeDetectionStrategy, ChangeDetectorRef,
    Component, OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import {
    FormsModule,
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormGroup, Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { finalize, Subject, takeUntil } from 'rxjs';
import { PasswordValidators } from '../../../../user/domain/validators/password-validator';
import { ChangePasswordRequest } from '../../../../user/domain/model/change-passaword.request';

import { MatSnackBar } from '@angular/material/snack-bar';
import { UserService } from '../../../../user/domain/service/user.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgFor, NgIf } from '@angular/common';

@Component({
    selector: 'settings-security',
    templateUrl: './security.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSlideToggleModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        NgIf,
        NgFor

    ],

})
export class SettingsSecurityComponent implements OnInit,OnDestroy {
    securityForm: UntypedFormGroup;
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    // Password strength properties
    currentPasswordStrength: number = 0;
    newPasswordStrength: number = 0;
    passwordStrengthText: string = '';
    passwordStrengthColor: string = '';

    // Loading state
    isLoading: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _formBuilder: UntypedFormBuilder,
        private _userService: UserService,
        private _snackBar: MatSnackBar,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Create the form
        this.securityForm = this._formBuilder.group({
            currentPassword: ['', [Validators.required, Validators.minLength(8)]],
            newPassword: ['', [Validators.required, PasswordValidators.strongPassword()]],
            twoStep: [true],
            askPasswordChange: [false],
        });

        // Subscribe to new password changes for real-time strength validation
        this.securityForm.get('newPassword')?.valueChanges
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(password => {
                this.updatePasswordStrength(password);
            });

        // Subscribe to current password changes for strength indication
        this.securityForm.get('currentPassword')?.valueChanges
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(password => {
                this.currentPasswordStrength = PasswordValidators.getPasswordStrength(password);
                this._changeDetectorRef.markForCheck();
            });
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Update password strength indicators
     */
    updatePasswordStrength(password: string): void {
        this.newPasswordStrength = PasswordValidators.getPasswordStrength(password);
        this.passwordStrengthText = PasswordValidators.getPasswordStrengthText(this.newPasswordStrength);
        this.passwordStrengthColor = PasswordValidators.getPasswordStrengthColor(this.newPasswordStrength);
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Get password validation errors for display
     */
    getPasswordValidationErrors(): string[] {
        const errors: string[] = [];
        const newPasswordControl = this.securityForm.get('newPassword');

        if (newPasswordControl?.errors && newPasswordControl.touched) {
            if (newPasswordControl.errors['required']) {
                errors.push('Password is required');
            }
            if (newPasswordControl.errors['minLength']) {
                errors.push('Password must be at least 8 characters long');
            }
            if (newPasswordControl.errors['uppercase']) {
                errors.push('Password must contain at least one uppercase letter');
            }
            if (newPasswordControl.errors['lowercase']) {
                errors.push('Password must contain at least one lowercase letter');
            }
            if (newPasswordControl.errors['number']) {
                errors.push('Password must contain at least one number');
            }
            if (newPasswordControl.errors['specialChar']) {
                errors.push('Password must contain at least one special character');
            }
        }

        return errors;
    }

    /**
     * Check if password field has errors
     */
    hasPasswordErrors(): boolean {
        const newPasswordControl = this.securityForm.get('newPassword');
        return !!(newPasswordControl?.errors && newPasswordControl.touched);
    }

    /**
     * Check if form is valid for submission
     */
    isFormValid(): boolean {
        return this.securityForm.valid && this.newPasswordStrength >= 3; // At least "Good" strength
    }

    /**
     * Save security settings
     */
    onSave(): void {
        if (!this.isFormValid()) {
            this._snackBar.open('Please fix all validation errors before saving.', 'Close', {
                duration: 3000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['warning-snackbar']
            });
            return;
        }

        this.isLoading = true;
        this.securityForm.disable();

        const formData = this.securityForm.value;

        // Prepare change password request
        const changePasswordRequest: ChangePasswordRequest = {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword
        };

        // Call change password service
        this._userService.changePassword(changePasswordRequest)
            .pipe(
                takeUntil(this._unsubscribeAll),
                finalize(() => {
                    this.isLoading = false;
                    this.securityForm.enable();
                    this._changeDetectorRef.markForCheck();
                })
            )
            .subscribe({
                next: (response) => {
                    console.log('✅ Password changed successfully:', response);

                    // Reset password fields
                    this.securityForm.patchValue({
                        currentPassword: '',
                        newPassword: ''
                    });

                    // Reset strength indicators
                    this.newPasswordStrength = 0;
                    this.currentPasswordStrength = 0;
                    this.passwordStrengthText = '';

                    this._snackBar.open('Password changed successfully!', 'Close', {
                        duration: 3000,
                        horizontalPosition: 'right',
                        verticalPosition: 'top',
                        panelClass: ['success-snackbar']
                    });
                },
                error: (error) => {
                    console.error('❌ Error changing password:', error);

                    let errorMessage = 'Failed to change password. Please try again.';

                    // Handle specific error cases
                    if (error.status === 400) {
                        errorMessage = 'Invalid current password or new password requirements not met.';
                    } else if (error.status === 429) {
                        errorMessage = 'Too many password change attempts. Please try again later.';
                    }

                    this._snackBar.open(errorMessage, 'Close', {
                        duration: 5000,
                        horizontalPosition: 'right',
                        verticalPosition: 'top',
                        panelClass: ['error-snackbar']
                    });
                }
            });
    }

    /**
     * Cancel changes
     */
    onCancel(): void {
        this.securityForm.reset({
            currentPassword: '',
            newPassword: '',
            twoStep: true,
            askPasswordChange: false,
        });

        // Reset strength indicators
        this.newPasswordStrength = 0;
        this.currentPasswordStrength = 0;
        this.passwordStrengthText = '';
        this._changeDetectorRef.markForCheck();
    }
    /**
     * Check if password has uppercase letter
     */
    hasUppercase(password: string): boolean {
        return /[A-Z]/.test(password || '');
    }

    /**
     * Check if password has lowercase letter
     */
    hasLowercase(password: string): boolean {
        return /[a-z]/.test(password || '');
    }

    /**
     * Check if password has number
     */
    hasNumber(password: string): boolean {
        return /[0-9]/.test(password || '');
    }

    /**
     * Check if password has special character
     */
    hasSpecialChar(password: string): boolean {
        return /[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>\/?]/.test(password || '');
    }

    /**
     * Check if password meets minimum length
     */

}
