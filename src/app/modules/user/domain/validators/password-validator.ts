import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class PasswordValidators {
    /**
     * Strong password validator
     * Must contain at least 8 characters, including uppercase, lowercase, numbers, and special characters
     */
    static strongPassword(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;

            if (!value) {
                return null; // Let required validator handle empty values
            }

            const errors: ValidationErrors = {};

            // Check minimum length
            if (value.length < 8) {
                errors['minLength'] = true;
            }

            // Check for uppercase letter
            if (!/[A-Z]/.test(value)) {
                errors['uppercase'] = true;
            }

            // Check for lowercase letter
            if (!/[a-z]/.test(value)) {
                errors['lowercase'] = true;
            }

            // Check for number
            if (!/[0-9]/.test(value)) {
                errors['number'] = true;
            }

            // Check for special character
            if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
                errors['specialChar'] = true;
            }

            return Object.keys(errors).length > 0 ? errors : null;
        };
    }

    /**
     * Password match validator for confirm password
     */
    static passwordMatch(passwordField: string, confirmPasswordField: string): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const password = control.get(passwordField);
            const confirmPassword = control.get(confirmPasswordField);

            if (!password || !confirmPassword) {
                return null;
            }

            return password.value === confirmPassword.value ? null : { passwordMismatch: true };
        };
    }

    /**
     * Get password strength level (0-5)
     */
    static getPasswordStrength(password: string): number {
        if (!password) return 0;

        let score = 0;

        // Length check
        if (password.length >= 8) score++;
        if (password.length >= 12) score++;

        // Character variety checks
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;

        return Math.min(score, 5);
    }

    /**
     * Get password strength text
     */
    static getPasswordStrengthText(strength: number): string {
        const strengthTexts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
        return strengthTexts[strength] || 'Very Weak';
    }

    /**
     * Get password strength color
     */
    static getPasswordStrengthColor(strength: number): string {
        const colors = ['#f44336', '#ff9800', '#ffc107', '#4caf50', '#2196f3', '#9c27b0'];
        return colors[strength] || '#f44336';
    }
}
