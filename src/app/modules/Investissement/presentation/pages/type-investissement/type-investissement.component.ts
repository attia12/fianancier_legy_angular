import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { InvestmentType } from '../../../domain/models/investment-type';
import { MatIcon } from '@angular/material/icon';
import {
    CreateInvestmentTypeComponent
} from '../../components/create-investment-type/create-investment-type.component';
import { MatDialog } from '@angular/material/dialog';
import { NgIf } from '@angular/common';
import { TypesDinvestissementService } from '../../../domain/services/types-dinvestissement.service';
import {
    InvestmentTypeDetailsComponent
} from '../../components/investment-type-details/investment-type-details.component';
import { Subject, takeUntil } from 'rxjs';



@Component({
    selector: 'app-type-investissement',
    imports: [
        MatIcon,


    ],
    templateUrl: './type-investissement.component.html',
    standalone: true,
    styleUrl: './type-investissement.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TypeInvestissementComponent implements OnInit{
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(private dialog: MatDialog,private typesDinvestissementService: TypesDinvestissementService, private _changeDetectorRef: ChangeDetectorRef) {
    }

    investmentTypes = signal<InvestmentType[]>([

    ]);



    onConfigure(type: any) {
        const dialogRef = this.dialog.open(InvestmentTypeDetailsComponent, {
            width: '900px',
            maxWidth: '95vw',
            maxHeight: '90vh',
            data: type,
            panelClass: 'custom-dialog-container'
        });
    }

    openModalAddType(): void {
        const dialogRef = this.dialog.open(CreateInvestmentTypeComponent, {
            width: '700px',


        });

        dialogRef.componentInstance.save.subscribe((result:any) => {
            console.log('Saved investment type:', result);
            this.addInvestmentTypeToList(result);
            dialogRef.close();
            // Optionally add to your list
        });

        dialogRef.componentInstance.close.subscribe(() => {
            dialogRef.close();
        });
    }

    protected readonly Object = Object;

    addInvestmentTypeToList(newInvestmentType: InvestmentType) {
        this.investmentTypes.update(current => [...current, newInvestmentType]);
    }
    fetchInvestmentTypes() {
        this.typesDinvestissementService.getData().subscribe(data => {
            this.investmentTypes.set(data);
            console.log("Data fetched:", data);
        });
    }

    ngOnInit() {
        this.typesDinvestissementService.data$.pipe(takeUntil(this._unsubscribeAll))
            .subscribe((responses: any[]) => {
                this.investmentTypes.set(responses);
                    this._changeDetectorRef.markForCheck();
            }
            );


        this.fetchInvestmentTypes(); // Fetch the data on component load
    }
}
