import {

    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component, computed, effect,
    OnDestroy,
    OnInit, signal,

} from '@angular/core';
import { InvestissementService } from '../../../domain/services/investissement.service';
import { Subject, takeUntil } from 'rxjs';

import { DatePipe, DecimalPipe, NgForOf, NgIf } from '@angular/common';

import { InvestorDetailsComponent } from '../../components/investor-details/investor-details.component';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';

import { FormsModule } from '@angular/forms';
import { EditInvestmentComponent } from '../../components/edit-investment/edit-investment.component';
import Swal from 'sweetalert2';


@Component({
    selector: 'app-investor-list',
    imports: [
        DecimalPipe,






        MatPaginator,

        DatePipe,

        FormsModule,


    ],
    templateUrl: './investor-list.component.html',
    standalone: true,
    styleUrl: './investor-list.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvestorListComponent implements OnInit , OnDestroy{

    private investorsData = signal<any[]>([]);
    searchTerm = signal<string>('');
    currentPage = signal<number>(1);
    pageSize = signal<number>(10);
    pageSizeOptions = signal<number[]>([5, 10, 25, 50, 100]);
    private _unsubscribeAll: Subject<any> = new Subject<any>();



    constructor(
        private _investissementService: InvestissementService,
        private cdr: ChangeDetectorRef,
        private dialog:MatDialog,

    )
    {
        // Effect to reset to first page when search changes
        effect(() => {
            this.searchTerm(); // Track search term changes
            this.currentPage.set(1); // Reset to first page
        });

        // Effect to adjust current page if it exceeds total pages
        effect(() => {
            const totalPages = this.totalPages();
            const currentPage = this.currentPage();

            if (currentPage > totalPages && totalPages > 0) {
                this.currentPage.set(totalPages);
            }
        });

    }


    ngOnInit(): void {
        this._investissementService.data$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((data) =>
            {
                this.investorsData.set(data.content)


                console.log("the component notified success",this.investorsData())



                this.cdr.markForCheck();


            });
    }

    // Computed signals for derived state
    filteredData = computed(() => {
        const data = this.investorsData();
        const term = this.searchTerm().toLowerCase().trim();

        if (!term) {
            return data;
        }

        return data.filter(investor =>
            investor.investorName.toLowerCase().includes(term) ||
            investor.email.toLowerCase().includes(term) ||
            investor.ref.toLowerCase().includes(term) ||
            investor.description.toLowerCase().includes(term) ||
            investor.typeId.toLowerCase().includes(term)
        );
    });

    totalItems = computed(() => this.investorsData().length);

    totalPages = computed(() => {
        const filtered = this.filteredData();
        return Math.ceil(filtered.length / this.pageSize());
    });

    paginatedData = computed(() => {
        const filtered = this.filteredData();
        const start = (this.currentPage() - 1) * this.pageSize();
        const end = start + this.pageSize();
        return filtered.slice(start, end);
    });


    ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    exportAsCSV() {
        this._investissementService.exportCsv();

    }

    exportAsExcel() {
        this._investissementService.exportExcel();

    }

    exportAsPDF() {
        this._investissementService.exportPdf();

    }

    openInvestorDetails(row) {
        console.log(row);
        this.dialog.open(InvestorDetailsComponent, {
            data: row,

        });
    }

    updateInvestor(investor: any): void {
        const dialogRef = this.dialog.open(EditInvestmentComponent, {
            data: investor,
            width: '700px',
            maxHeight: '90vh',
            disableClose: true
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                console.log('Investment updated:', result);
                // The service already updates the BehaviorSubject, so the UI will automatically update
            }
        });
    }

    deleteInvestor(investor: any): void {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: `Voulez-vous vraiment supprimer l'investissement de ${investor.investorName}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#FF680D',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                this._investissementService.deleteInvestment(investor.id).subscribe({
                    next: () => {
                        Swal.fire({
                            title: 'Supprimé!',
                            text: 'L\'investissement a été supprimé avec succès.',
                            icon: 'success',
                            confirmButtonColor: '#FF680D'
                        });
                    },
                    error: (error) => {
                        console.error('Error deleting investment:', error);
                        Swal.fire({
                            title: 'Erreur!',
                            text: 'Une erreur est survenue lors de la suppression.',
                            icon: 'error',
                            confirmButtonColor: '#FF680D'
                        });
                    }
                });
            }
        });
    }

    onSearchChange(event: Event): void {
        const target = event.target as HTMLInputElement;
        this.searchTerm.set(target.value);
    }

    // Pagination handlers
    onPageChange(event: PageEvent): void {
        this.currentPage.set(event.pageIndex + 1);
        this.pageSize.set(event.pageSize);
    }
}
