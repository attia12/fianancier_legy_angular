import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import {  ChartComponent } from 'ng-apexcharts';

import { MatIcon } from '@angular/material/icon';
import { ListCoutComponent } from '../presentation/components/list-cout/list-cout.component';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, startWith, Subject, switchMap, takeUntil } from 'rxjs';
import { DeleveryCoutService } from '../domain/services/delevery-cout.service';
import { MatButton } from '@angular/material/button';
import { ConfigModalComponent } from '../presentation/components/config-modal/config-modal.component';
import { MatDialog } from '@angular/material/dialog';
export type ChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    xaxis: ApexXAxis;
    dataLabels: ApexDataLabels;
    plotOptions: ApexPlotOptions;
    fill: ApexFill;
    title: ApexTitleSubtitle;
};

export type PieChartOptions = {
    series: ApexNonAxisChartSeries;
    chart: ApexChart;
    labels: string[];
    legend: ApexLegend;
    responsive: ApexResponsive[];
};

@Component({
    selector: 'app-delivery-costs',
    imports: [
        ChartComponent,

        MatIcon,


        ListCoutComponent,
        MatFormField,
        MatInput,
        ReactiveFormsModule,
        MatLabel,
        MatButton,
    ],
    templateUrl: './delivery-costs.component.html',
    standalone: true,
    styleUrl: './delivery-costs.component.scss',
})
export class DeliveryCostsComponent implements OnInit,OnDestroy{
     dateForm: FormGroup<{ endDate: FormControl<string | null>; startDate: FormControl<string | null> }>;
    private _unsubscribeAll: Subject<any> = new Subject<any>();


    // Sample data for the charts
    restaurants = [
        'Chez Marcel', 'Brasserie du Marché', 'Le Bistrot Parisien',
        "La Table d'Eugène", 'La Petite Cuisine', 'Le Gourmet', 'Le Café des Artistes'
    ];

    costs = [15, 13, 12.5, 11.2, 10, 9, 8];

    public barChartOptions: Partial<ChartOptions> = {
        series: [{
            name: 'Coût de Livraison',
            data: this.costs
        }],
        chart: {
            type: 'bar',
            height: 300
        },
        xaxis: {
            categories: this.restaurants,
            labels: {
                rotate: -45,
                style: { fontFamily: 'Inter', fontSize: '13px' }
            }
        },
        dataLabels: {
            enabled: false
        },
        plotOptions: {
            bar: {
                borderRadius: 5,
                columnWidth: '45%'
            }
        },
        fill: {
            colors: ['#8B5CF6'] // violet-500
        },
        title: {
            text: ''
        }
    };

    public pieChartOptions: Partial<PieChartOptions> = {
        series: this.costs,
        chart: {
            type: 'pie',
            height: 300
        },
        labels: this.restaurants,
        legend: {
            position: 'right',
            fontSize: '14px',
            fontFamily: 'Inter'
        },
        responsive: [
            {
                breakpoint: 480,
                options: {
                    chart: { width: 200 },
                    legend: { position: 'bottom' }
                }
            }
        ]
    };


    getTotal(): string {
        return this.costs.reduce((sum, val) => sum + val, 0).toFixed(2);
    }
    constructor(private _coutDeleveryService: DeleveryCoutService, private _formBuilder: FormBuilder,private dialog: MatDialog ) {
        this.initializeDateForm();
    }
    private initializeDateForm(): void {
        // Set default dates (last 7 days)
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);

        this.dateForm = this._formBuilder.group({
            startDate: [weekAgo.toISOString().split('T')[0]],
            endDate: [today.toISOString().split('T')[0]]
        });
    }


    ngOnInit(): void {

        this.setupDateChangeListener();


    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }
    private setupDateChangeListener(): void {
        // Listen to form changes with debouncing and request cancellation
        this.dateForm.valueChanges
            .pipe(
               // startWith(this.dateForm.value), // Emit initial value
                debounceTime(1000), // Wait 300ms after user stops typing
                distinctUntilChanged((prev, curr) =>
                    prev.startDate === curr.startDate && prev.endDate === curr.endDate
                ),
                switchMap(({ startDate, endDate }) => {
                    // switchMap automatically cancels previous requests
                    if (startDate && endDate) {
                        return this._coutDeleveryService.getData(startDate, endDate);
                    }
                    return [];
                }),
                takeUntil(this._unsubscribeAll)
            )
            .subscribe({
                next: (data) => {
                    console.log('Data loaded successfully:', data);

                },
                error: (error) => {
                    console.error('Error loading data:', error);
                    // Handle error (show toast, etc.)
                }
            });
    }


    openConfigModal() {
        const dialogRef = this.dialog.open(ConfigModalComponent, {
            width: '700px',
            maxWidth: '90vw',
            disableClose: true,

        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                console.log('Config updated:', result);
                // Optionally refresh your data here
            }
        });
    }
}
