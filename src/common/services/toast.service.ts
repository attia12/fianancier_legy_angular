import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

    constructor(private toastr: ToastrService) { }

    showToast(type: 'success' | 'error' | 'info' | 'warning', message: string, title: string = ''): void {
        const config = this.getToastConfig(type);

        switch (type) {
            case 'success':
                this.toastr.success(message, title, config);
                break;
            case 'error':
                this.toastr.error(message, title, config);
                break;
            case 'info':
                this.toastr.info(message, title, config);
                break;
            case 'warning':
                this.toastr.warning(message, title, config);
                break;
            default:
                console.error('Invalid toast type');
        }
    }

    private getToastConfig(type: string) {
        const baseConfig = {
            timeOut: 5000,
            closeButton: true,
            progressBar: true,
            positionClass: 'toast-top-right',
            enableHtml: true,
            tapToDismiss: true,
            toastClass: `ngx-toastr custom-toast-${type}`,
            titleClass: `toast-title-${type}`,
            messageClass: `toast-message-${type}`,
        };

        return baseConfig;
    }

    // Convenience methods for each type
    success(message: string, title: string = 'Succès') {
        this.showToast('success', message, title);
    }

    error(message: string, title: string = 'Erreur') {
        this.showToast('error', message, title);
    }

    info(message: string, title: string = 'Information') {
        this.showToast('info', message, title);
    }

    warning(message: string, title: string = 'Attention') {
        this.showToast('warning', message, title);
    }

}
