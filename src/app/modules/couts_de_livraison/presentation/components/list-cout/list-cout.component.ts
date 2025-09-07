import { Component, computed, OnDestroy, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

import { CurrencyPipe } from '@angular/common';
import { combineLatest, Subject, takeUntil } from 'rxjs';

import { DeleveryCoutService } from '../../../domain/services/delevery-cout.service';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatButton } from '@angular/material/button';

import { MatDialog } from '@angular/material/dialog';

import { PdfPreviewModalComponent } from '../pdf-preview-modal/pdf-preview-modal.component';
import { ToastService } from '../../../../../../common/services/toast.service';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-list-cout',
    imports: [
        MatIcon,


        CurrencyPipe,
        MatButton,


        MatPaginator,
        MatFormField,
        MatLabel,
        MatInput,
    ],
    templateUrl: './list-cout.component.html',
    standalone: true,
    styleUrl: './list-cout.component.scss',
})
export class ListCoutComponent implements OnInit,OnDestroy{
    // Signals for reactive data management
    data = signal<any[]>([]);
    currentPage = signal(0);
    pageSize = signal(10);
    isLoadingPdf = signal(false);
    searchQuery = signal<string>('');
    isLoading = signal<boolean>(false);

    // Computed signals for derived data
    filteredData = computed(() => {
        const query = this.searchQuery().toLowerCase().trim();
        if (!query) return this.data();

        return this.data().filter(person =>
            person.firstname.toLowerCase().includes(query) ||
            person.lastname.toLowerCase().includes(query) ||
            person.email.toLowerCase().includes(query) ||
            person.phoneNumber.includes(query)
        );
    });

    paginatedData = computed(() => {
        const start = this.currentPage() * this.pageSize();
        const end = start + this.pageSize();
        return this.filteredData().slice(start, end);
    });

    totalPersonnel = computed(() => this.filteredData().length);

    totalDeliveries = computed(() =>
        this.filteredData().reduce((sum, person) => sum + person.totalDeliveries, 0)
    );

    totalPayout = computed(() =>
        this.filteredData().reduce((sum, person) => sum + person.finalPayout, 0)
    );

    successRate = computed(() => {
        const totalDeliveries = this.totalDeliveries();
        const totalRefusals = this.filteredData().reduce((sum, person) => sum + person.totalRefusals, 0);
        const total = totalDeliveries + totalRefusals;
        return total > 0 ? Math.round((totalDeliveries / total) * 100) : 0;
    });

    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _coutDeleveryService: DeleveryCoutService,
        private _dialog: MatDialog,
        private _snackBar:ToastService
    ) {}

    ngOnInit(): void {
        // this._coutDeleveryService.data$
        //     .pipe(takeUntil(this._unsubscribeAll))
        //     .subscribe((data: any[]) => {
        //         this.data.set(data || []);
        //         console.log('Delivery personnel data:', this.data());
        //     });
        combineLatest([
            this._coutDeleveryService.data$,
            this._coutDeleveryService.loading$
        ])
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(([data, loading]) => {
                this.data.set(data || []);
                this.isLoading.set(loading);
                console.log('Delivery personnel data:', this.data());
                console.log('Loading state:', loading);
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    onPageChange(event: PageEvent): void {
        this.currentPage.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }

    onSearchChange(): void {
        // Reset to first page when searching
        this.currentPage.set(0);
    }



    onSearchInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.searchQuery.set(target.value);
        this.onSearchChange();
    }



    exportToCSV(): void {
        console.log('Exporting to CSV...');
        // Implement CSV export logic
    }

    generateReport(): void {
        this.isLoadingPdf.set(true);

        this._coutDeleveryService.exportWeeklyPayoutsToPdf()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (blob: Blob) => {
                    this.isLoadingPdf.set(false);
                    this.openPdfModal(blob);
                    this._snackBar.success('Rapport PDF généré avec succès!');
                },
                error: (error) => {
                    this.isLoadingPdf.set(false);
                    console.error('Error generating PDF:', error);
                    this._snackBar.error('Erreur lors de la génération du rapport PDF');
                }
            });
    }

    private openPdfModal(blob: Blob): void {
        const url = window.URL.createObjectURL(blob);
        const dialogRef = this._dialog.open(PdfPreviewModalComponent, {
            width: '90vw',
            height: '90vh',
            maxWidth: '1200px',
            maxHeight: '800px',
            data: { pdfUrl: url }
        });

        dialogRef.afterClosed().subscribe(() => {
            window.URL.revokeObjectURL(url);
        });
    }
}
