import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import {  MatMenuModule } from '@angular/material/menu';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { MatDividerModule } from '@angular/material/divider';
import { Store } from '@ngrx/store';

import { Router } from '@angular/router';
import { AuthFacade } from '../../../../store/user/auth.facade';
import { UserService } from '../../../modules/user/domain/service/user.service';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../../core/user/user.types';

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,


    styleUrl: './user-profile.component.scss',
    imports: [
        MatButtonModule,
        MatMenuModule,
        MatIconModule,

        MatDividerModule,
    ],

})
export class UserProfileComponent implements OnInit,OnDestroy{
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    user: User;

    constructor(private auth:AuthFacade, private _changeDetectorRef: ChangeDetectorRef,
                private _router: Router,
                private _userService: UserService) {}
    ngOnInit(): void {
        // Subscribe to user changes
        this._userService.userProfile$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((user: User) => {
                this.user = user;

                // Mark for check
                this._changeDetectorRef.markForCheck();
            });
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }


    onLogout(): void {
        this.auth.apiLogout();


    }

    onProfileClick() {


        this._router.navigate(['/dashboard/profile'], {
            state: { user: this.user },
        });

    }

    getUserInitials(username: string): string {
        if (!username) return 'U';
        return username.charAt(0).toUpperCase();
    }
}
