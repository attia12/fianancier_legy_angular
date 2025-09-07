import { inject } from '@angular/core';
import { NavigationService } from 'app/core/navigation/navigation.service';
import { MessagesService } from 'app/layout/common/messages/messages.service';
import { NotificationsService } from 'app/layout/common/notifications/notifications.service';

import { ShortcutsService } from 'app/layout/common/shortcuts/shortcuts.service';
import { forkJoin, switchMap, take } from 'rxjs';

import { TokenService } from '../common/services/token.service';
import { UserService } from './modules/user/domain/service/user.service';
import { Store } from '@ngrx/store';
import { selectToken } from '../store/user/user.selectors';

export const initialDataResolver = () => {
    const messagesService = inject(MessagesService);
    const navigationService = inject(NavigationService);
    const notificationsService = inject(NotificationsService);
    const userService=inject(UserService);
    const shortcutsService = inject(ShortcutsService);
    const tokenService = inject(TokenService);
    const store = inject(Store);
    // Fork join multiple API endpoint calls to wait all of them to finish
    // Fork join multiple API endpoint calls to wait all of them to finish
    return store.select(selectToken).pipe(
        take(1),
        switchMap(token => {
            const userId = tokenService.getUserIdFromToken(token);



            return forkJoin([
                navigationService.get(),
                messagesService.getAll(),
                notificationsService.getAll(),

                shortcutsService.getAll(),
                userService.getUserProfile(userId),
            ]);
        })
    );
};
