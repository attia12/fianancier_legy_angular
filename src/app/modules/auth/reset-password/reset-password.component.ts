import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import {
    FormsModule,
    NgForm,
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormGroup,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { FuseValidators } from '@fuse/validators';
import { AuthService } from 'app/core/auth/auth.service';
import { finalize, Subject, takeUntil } from 'rxjs';
import { AuthFacade } from '../../../../store/user/auth.facade';

@Component({
    selector: 'auth-reset-password',
    templateUrl: './reset-password.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    imports: [
        FuseAlertComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        RouterLink,
    ],
})
export class AuthResetPasswordComponent implements OnInit {
    @ViewChild('resetPasswordNgForm') resetPasswordNgForm: NgForm;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    resetPasswordForm: UntypedFormGroup;
    showAlert: boolean = false;
    isLoading: boolean = false;

    private email: string | null = null;
    private code: string | null = null;
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _authFacade: AuthFacade,
        private _formBuilder: UntypedFormBuilder,
        private _route: ActivatedRoute,
        private _router: Router
    ) {}

    ngOnInit(): void {
        // Get email and code from query parameters
        this.email = this._route.snapshot.queryParamMap.get('email');
        this.code = this._route.snapshot.queryParamMap.get('code');

        // If email or code is missing, redirect to forgot password
        if (!this.email || !this.code) {
            this._router.navigate(['/forgot-password']);
            return;
        }

        // Create the form
        this.resetPasswordForm = this._formBuilder.group(
            {
                password: ['', [Validators.required, Validators.minLength(6)]],
                passwordConfirm: ['', Validators.required],
            },
            {
                validators: FuseValidators.mustMatch(
                    'password',
                    'passwordConfirm'
                ),
            }
        );

        this.setupSubscriptions();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    private setupSubscriptions(): void {
        // Subscribe to loading state
        this._authFacade.loading$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(loading => {
                this.isLoading = loading;
                if (loading) {
                    this.resetPasswordForm.disable();
                } else {
                    this.resetPasswordForm.enable();
                }
            });

        // Subscribe to error state
        this._authFacade.error$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(error => {
                if (error) {
                    this.alert = {
                        type: 'error',
                        message: error,
                    };
                    this.showAlert = true;
                }
            });

        // Subscribe to success state - you'll need to add this selector
        this._authFacade.resetPasswordSuccess$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(success => {
                if (success) {
                    this.alert = {
                        type: 'success',
                        message: 'Your password has been reset successfully.',
                    };
                    this.showAlert = true;
                }
            });
    }

    resetPassword(): void {
        // Return if the form is invalid
        if (this.resetPasswordForm.invalid) {
            return;
        }

        // Hide the alert
        this.showAlert = false;

        // Clear any previous errors
        this._authFacade.clearError();

        // Get the new password
        const newPassword = this.resetPasswordForm.get('password')?.value;

        // Dispatch the reset password action
        if (this.email && this.code) {
            this._authFacade.resetPassword(this.email, this.code, newPassword);
        }
    }
}
