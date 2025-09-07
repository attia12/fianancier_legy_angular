import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DatePipe, DecimalPipe, NgForOf, NgIf } from '@angular/common';


@Component({
    selector: 'app-investor-details',
    imports: [
        DecimalPipe,
        DatePipe,
        NgForOf,
        NgIf,

    ],
    templateUrl: './investor-details.component.html',
    standalone: true,
    styleUrl: './investor-details.component.scss',
})
export class InvestorDetailsComponent {
    constructor(@Inject(MAT_DIALOG_DATA) public data: any,
                private dialogRef: MatDialogRef<InvestorDetailsComponent>) {}

    protected readonly Object = Object;

    close() {
        this.dialogRef.close();

    }

    onEdit() {

    }

    onPrint() {

    }
    getFieldKeys(): string[] {
        return this.data.fieldValues ? Object.keys(this.data.fieldValues) : [];
    }
}
