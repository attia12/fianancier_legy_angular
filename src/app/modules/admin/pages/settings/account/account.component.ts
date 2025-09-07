import { TextFieldModule } from '@angular/cdk/text-field';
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
    UntypedFormGroup,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { finalize, Subject, takeUntil } from 'rxjs';
import { User } from '../../../../../core/user/user.types';
import { Router } from '@angular/router';
import { UserService } from '../../../../user/domain/service/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';


@Component({
    selector: 'settings-account',
    templateUrl: './account.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        TextFieldModule,
        MatSelectModule,
        MatOptionModule,
        MatButtonModule,
    ],
})
export class SettingsAccountComponent implements OnInit,OnDestroy {
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    user: User;
    accountForm: UntypedFormGroup;

    /**
     * Constructor
     */
    constructor(private _formBuilder: UntypedFormBuilder,  private _changeDetectorRef: ChangeDetectorRef, private _router: Router,
                private _userService: UserService,private _snackBar:MatSnackBar){
        this.accountForm = this._formBuilder.group({
            firstname: ['', [Validators.required]],
            lastname: ['', [Validators.required]],
            username: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            phoneNumber: [''],
            rib: ['']
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Get user data from router state
        const navigationState = this._router.getCurrentNavigation()?.extras.state;
        if (navigationState && navigationState['user']) {
            this.user = navigationState['user'];
            this.populateForm();
        } else {
            // Fallback: Subscribe to user changes from service
            this._userService.userProfile$
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe((user: User) => {
                    this.user = user;
                    this.populateForm();

                    // Mark for check
                    this._changeDetectorRef.markForCheck();
                });
        }
    }

    /**
     * Populate the form with user data
     */
    private populateForm(): void {
        if (this.user) {
            this.accountForm.patchValue({
                firstname: this.user.firstname || '',
                lastname: this.user.lastname || '',
                username: this.user.username || '',
                email: this.user.email || '',
                phoneNumber: this.user.phoneNumber || '',
                rib: this.user.rib || ''
            });

            // Mark for check
            this._changeDetectorRef.markForCheck();
        }
    }
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    onSave(): void {
        // if (this.accountForm.valid) {
            // Disable the form to show loading state
            this.accountForm.disable();

            const formData = {
                firstname: this.accountForm.get('firstname')?.value,
                lastname: this.accountForm.get('lastname')?.value,
                username: this.accountForm.get('username')?.value,
                email: this.accountForm.get('email')?.value,
                phoneNumber: this.accountForm.get('phoneNumber')?.value,
                rib: this.accountForm.get('rib')?.value
            };

            // Call the update service
            this._userService.updateUserProfile(formData)
                .pipe(
                    takeUntil(this._unsubscribeAll),
                    finalize(() => {
                        // Re-enable form regardless of success/failure
                        this.accountForm.enable();
                        this._changeDetectorRef.markForCheck();
                    })
                )
                .subscribe({
                    next: (updatedUser:any) => {
                        console.log('✅ User profile updated successfully:', updatedUser);

                        // Show success message
                        this._snackBar.open('Profile updated successfully!', 'Close', {
                            duration: 3000,
                            horizontalPosition: 'right',
                            verticalPosition: 'top',
                            panelClass: ['success-snackbar']
                        });

                        // The user profile will be automatically updated via the service's BehaviorSubject
                        // and the subscription in ngOnInit will handle the UI update
                    },
                    error: (error) => {
                        console.error('❌ Error updating user profile:', error);

                        // Show error message
                        this._snackBar.open('Failed to update profile. Please try again.', 'Close', {
                            duration: 5000,
                            horizontalPosition: 'right',
                            verticalPosition: 'top',
                            panelClass: ['error-snackbar']
                        });
                    }
                });
        // } else {
        //     // Show validation error
        //     this._snackBar.open('Please fill in all required fields correctly.', 'Close', {
        //         duration: 3000,
        //         horizontalPosition: 'right',
        //         verticalPosition: 'top',
        //         panelClass: ['warning-snackbar']
        //     });
        // }
    }
}
