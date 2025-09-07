import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import { AuthFacade } from '../store/user/auth.facade';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    imports: [RouterOutlet],
})
export class AppComponent implements OnInit,OnDestroy{
    /**
     * Constructor
     */
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private authFacade: AuthFacade,
        private router: Router
    ) {}

    ngOnInit(): void {
        // Dispatch autoLogin immediately on app initialization
        this.authFacade.autoLogin();

        // Handle authentication state changes
        combineLatest([
            this.authFacade.isAuthenticated$,
            this.authFacade.loading$
        ])
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(([isAuthenticated, loading]) => {
                // Only act when loading is complete
                if (!loading) {
                    if (isAuthenticated) {
                        // User is authenticated, navigate to dashboard if not already there
                        const currentUrl = this.router.url;
                        if (currentUrl === '/sign-in' || currentUrl === '/' || currentUrl === '/login') {
                            this.router.navigate(['/dashboard']);
                        }
                    }
                }
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }
}
