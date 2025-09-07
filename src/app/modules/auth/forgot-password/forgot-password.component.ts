import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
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
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';

import { finalize, Subject, takeUntil } from 'rxjs';
import { AuthFacade } from '../../../../store/user/auth.facade';

@Component({
    selector: 'auth-forgot-password',
    templateUrl: './forgot-password.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    imports: [
        FuseAlertComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        RouterLink,
    ],
})
export class AuthForgotPasswordComponent implements OnInit,OnDestroy {
    @ViewChild('forgotPasswordNgForm') forgotPasswordNgForm: NgForm;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    forgotPasswordForm: UntypedFormGroup;
    showAlert: boolean = false;
    forgotPasswordLoading$ = this.authFacade.forgotPasswordLoading$;
    forgotPasswordSuccess$ = this.authFacade.forgotPasswordSuccess$;
    forgotPasswordMessage$ = this.authFacade.forgotPasswordMessage$;
    error$ = this.authFacade.error$;

    /**
     * Constructor
     */
    constructor(

        private _formBuilder: UntypedFormBuilder,
        private authFacade: AuthFacade,
        private router: Router
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Create the form
        this.forgotPasswordForm = this._formBuilder.group({
            email: ['', [Validators.required, Validators.email]],
        });
        // Subscribe to loading state
        this.forgotPasswordLoading$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((loading) => {
                if (loading) {
                    this.forgotPasswordForm.disable();
                } else {
                    this.forgotPasswordForm.enable();
                }
            });

        // Subscribe to success state
        // this.forgotPasswordSuccess$
        //     .pipe(takeUntil(this._unsubscribeAll))
        //     .subscribe((success) => {
        //         if (success) {
        //             this.forgotPasswordMessage$
        //                 .pipe(takeUntil(this._unsubscribeAll))
        //                 .subscribe((message) => {
        //                     this.alert = {
        //                         type: 'success',
        //                         message: message || 'Password reset email sent successfully'
        //                     };
        //                     this.showAlert = true;
        //                     this.forgotPasswordNgForm.resetForm();
        //
        //                     // Navigate to verification page after 2 seconds
        //                     setTimeout(() => {
        //                         this.router.navigate(['/confirmation-required'], {
        //                             queryParams: { email: this.forgotPasswordForm.get('email')?.value }
        //                         });
        //                     }, 2000);
        //                 });
        //         }
        //     });
        this.forgotPasswordSuccess$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((success) => {
                if (success) {
                    const email = this.forgotPasswordForm.get('email')?.value;
                    this.forgotPasswordMessage$
                        .pipe(takeUntil(this._unsubscribeAll))
                        .subscribe((message) => {
                            this.alert = {
                                type: 'success',
                                message: message || 'Password reset email sent successfully'
                            };
                            this.showAlert = true;
                            this.forgotPasswordNgForm.resetForm();

                            // Navigate immediately with email
                            setTimeout(() => {
                                this.router.navigate(['/confirmation-required'], {
                                    queryParams: { email: email }
                                });
                            }, 1000); // Reduced timeout
                        });
                }
            });

        // Subscribe to error state
        this.error$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((error) => {
                if (error) {
                    this.alert = {
                        type: 'error',
                        message: error
                    };
                    this.showAlert = true;
                } else {
                    this.showAlert = false;
                }
            });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Send the reset link
     */
    sendResetLink(): void {
        if (this.forgotPasswordForm.invalid) {
            return;
        }

        this.showAlert = false;
        this.authFacade.clearError();

        const email = this.forgotPasswordForm.get('email')?.value;
        this.authFacade.forgotPassword(email);
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }
}
