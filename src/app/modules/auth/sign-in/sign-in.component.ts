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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';
import { Store } from '@ngrx/store';

import { selectIsAuthenticated } from '../../../../store/user/user.selectors';
import { AuthFacade } from '../../../../store/user/auth.facade';
import { Subject, takeUntil } from 'rxjs';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'auth-sign-in',
    templateUrl: './sign-in.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    imports: [
        RouterLink,
         FuseAlertComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatCheckboxModule,
        MatProgressSpinnerModule,
        AsyncPipe
    ],
})
export class AuthSignInComponent implements OnInit,OnDestroy {
    @ViewChild('signInNgForm') signInNgForm: NgForm;
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    signInForm: UntypedFormGroup;
    showAlert: boolean = false;

    loading$ = this.authFacade.loading$;
    error$ = this.authFacade.error$;

    /**
     * Constructor
     */
    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _formBuilder: UntypedFormBuilder,
        private _router: Router,
        private _store: Store,
        private authFacade: AuthFacade
    ) {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {

        // Create the form
        this.signInForm = this._formBuilder.group({
            email: [
                'hughes.brian@company.com',
                [Validators.required, Validators.email],
            ],
            password: ['admin', Validators.required],
            rememberMe: [''],
        });


        // Subscribe to loading state
        this.loading$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((loading) => {
                if (loading) {
                    this.signInForm.disable();
                } else {
                    this.signInForm.enable();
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
        this.authFacade.autoLogin();




    }


    signIn(): void {
        // Return if the form is invalid
        if (this.signInForm.invalid) {
            return;
        }

        // Clear any previous alerts
        this.showAlert = false;
        this.authFacade.clearError();

        // Get form values
        const { email, password } = this.signInForm.value;

        console.log("🚀 Dispatching login action:", { email, password });

        // Dispatch login action through the facade
        this.authFacade.login(email, password);
    }
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }


}
