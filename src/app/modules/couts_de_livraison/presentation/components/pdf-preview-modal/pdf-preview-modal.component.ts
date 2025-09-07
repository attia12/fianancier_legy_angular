import { Component, Inject } from '@angular/core';
import { MatToolbar } from '@angular/material/toolbar';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-pdf-preview-modal',
    imports: [
        MatToolbar,
        MatIcon,
        MatIconButton,
        MatTooltip,
        MatDialogActions,
        MatButton,
    ],
    templateUrl: './pdf-preview-modal.component.html',
    standalone: true,
    styleUrl: './pdf-preview-modal.component.scss',
})
export class PdfPreviewModalComponent {
    safePdfUrl: SafeResourceUrl;

    constructor(
        public dialogRef: MatDialogRef<PdfPreviewModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { pdfUrl: string },
        private sanitizer: DomSanitizer
    ) {
        this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(data.pdfUrl);
    }

    closeModal(): void {
        this.dialogRef.close();
    }

    downloadPdf(): void {
        const link = document.createElement('a');
        link.href = this.data.pdfUrl;
        link.download = `rapport-livraisons-${new Date().toISOString().split('T')[0]}.pdf`;
        link.click();
    }

    printPdf(): void {
        const printWindow = window.open(this.data.pdfUrl, '_blank');
        if (printWindow) {
            printWindow.addEventListener('load', () => {
                printWindow.print();
            });
        }
    }

}
