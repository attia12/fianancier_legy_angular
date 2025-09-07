import { ChangeDetectionStrategy, Component, computed, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { DecimalPipe, NgIf } from '@angular/common';
import { MatIconButton } from '@angular/material/button';

import { Subject, takeUntil } from 'rxjs';
import { RapportService } from '../../../domain/services/rapport.service';
import { ToastService } from '../../../../../../common/services/toast.service';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTooltip } from '@angular/material/tooltip';
import { MatDialog } from '@angular/material/dialog';
import { PayoutDetailsModalComponent } from '../payout-details-modal/payout-details-modal.component';




@Component({
    selector: 'app-list-commision',
    imports: [
        FormsModule,
        MatIcon,
        DecimalPipe,
        MatIconButton,
        NgIf,
        MatPaginator,
        MatTooltip,

    ],
    templateUrl: './list-commision.component.html',
    standalone: true,
    styleUrl: './list-commision.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush
})
export class ListCommisionComponent implements OnInit ,OnDestroy{
    editMode = signal(false);
    search = signal('');
    sort = signal('asc');
    pageSize = signal(10);
    pageIndex = signal(0);
    originalData = signal<any[]>([]);




    private _unsubscribeAll: Subject<any> = new Subject<any>();

    data = signal([

    ]);


    filteredAndSortedData = computed(() => {
        let list = [...this.data()]; // Create a copy to avoid mutating original
        const query = this.search().toLowerCase();

        // Apply search filter
        if (query) {
            list = list.filter(item =>
                (item.nom?.toLowerCase() ?? '').includes(query) ||
                (item.mainCuisineType?.toLowerCase() ?? '').includes(query) // Fixed: was 'specialite'
            );
        }

        // Apply sorting
        const sortDirection = this.sort();
        if (sortDirection === 'asc') {
            list = list.sort((a, b) => {
                const nameA = a.nom?.toLowerCase() ?? '';
                const nameB = b.nom?.toLowerCase() ?? '';
                return nameA.localeCompare(nameB);
            });
        } else if (sortDirection === 'desc') {
            list = list.sort((a, b) => {
                const nameA = a.nom?.toLowerCase() ?? '';
                const nameB = b.nom?.toLowerCase() ?? '';
                return nameB.localeCompare(nameA);
            });
        }

        return list;
    });

    // Computed for total items (for pagination)
    totalItems = computed(() => this.filteredAndSortedData().length);

    // Computed for paginated data
    filteredData = computed(() => {
        const list = this.filteredAndSortedData();
        const startIndex = this.pageIndex() * this.pageSize();
        const endIndex = startIndex + this.pageSize();

        return list.slice(startIndex, endIndex);
    });
  constructor(private _rapportService: RapportService,private _toastService: ToastService,private dialog: MatDialog) {
  }
    refresh() {
        console.log('🔄 Refresh clicked');
    }

    modifyRates() {
        if (this.editMode()) {

            this.saveCommissionChanges();
        } else {
            // Edit mode - store original data for potential rollback
            this.originalData.set([...this.data()]);
            this.editMode.set(true);
        }
    }
    ngOnInit(): void {
        this._rapportService.data$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((data) =>
            {

                this.data.set(data);
                console.log("-----------",this.data())



            });
    }
    ngOnDestroy(): void
    {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }


    exportPdfForOneRestaurant(item: any): void {
      console.log("item",item)
        if (!item || !item.id) {
            this._toastService.showToast('error', 'ID du restaurant manquant.', 'Erreur');
            return;
        }

        this._rapportService.exportToPdfByRestaurantId(item.id).subscribe({
            next: (blob: Blob) => {
                const url = window.URL.createObjectURL(blob);
                window.open(url, '_blank');

                this._toastService.showToast('success', `PDF généré pour ${item.nom}`, 'Succès');
            },
            error: (err) => {
                console.error('❌ Erreur lors de la génération du PDF', err);
                this._toastService.showToast('error', `Impossible de générer le PDF pour ${item.nom}`, 'Erreur');
            }
        });
    }
    onPageChange(event: PageEvent): void {
        this.pageIndex.set(event.pageIndex);
        this.pageSize.set(event.pageSize);
    }

    onSearchChange(): void {
        this.pageIndex.set(0); // Reset to first page when searching
    }

    onSortChange(): void {
        this.pageIndex.set(0); // Reset to first page when sorting
    }
    saveCommissionChanges() {
        const updates = this.data().map(item => ({
            restaurantId: item.id,
            commission: item.commission
        }));

        this._rapportService.updateMultipleCommissions(updates).subscribe({
            next: (response) => {
                this.editMode.set(false);
                this._toastService.showToast('success', 'Taux de commission mis à jour avec succès', 'Succès');


            },
            error: (error) => {
                console.error('Error updating commissions:', error);
                this._toastService.showToast('error', 'Erreur lors de la mise à jour des taux', 'Erreur');

                // Rollback to original data
                this.data.set([...this.originalData()]);
                this.editMode.set(false);
            }
        });
    }

    openPayoutDetailsModal(restaurantId: string): void {
        const dialogRef = this.dialog.open(PayoutDetailsModalComponent, {
            width: '700px',
            maxWidth: '90vw',
            maxHeight: '90vh',
            data: { restaurantId },
            disableClose: false,

        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                // Handle any result from the modal if needed
                console.log('Modal closed with result:', result);
            }
        });
    }
}
