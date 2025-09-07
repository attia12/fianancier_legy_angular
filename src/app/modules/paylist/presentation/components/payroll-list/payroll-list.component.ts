import { ChangeDetectionStrategy, Component, computed, effect, input, OnInit, output, signal } from '@angular/core';
import { NgClass, NgForOf } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { catchError, finalize, of } from 'rxjs';
import { PayService } from '../../../domain/pay.service';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { EntityType } from '../../../paylist/paylist.component';


enum LoadingState {
    IDLE = 'idle',
    LOADING = 'loading',
    SUCCESS = 'success',
    ERROR = 'error'
}

@Component({
    selector: 'app-payroll-list',
    imports: [

        NgClass,
        MatIcon,
        MatFormField,
        MatSelect,
        MatOption,
        MatProgressSpinner,
        MatLabel
    ],
    templateUrl: './payroll-list.component.html',
    standalone: true,
    styleUrl: './payroll-list.component.scss',
    changeDetection:ChangeDetectionStrategy.OnPush

})
export class PayrollListComponent {
    selectedPeriod = input<string | null>();
    entityType = input<EntityType>('employees');
    selected = output<any | null>();

    selectedZone = signal<any | null>(null);
    selectedEntity = signal<any | null>(null); // Can be driver or restaurant

    zones = signal<any[]>([]);
    entities = signal<any[]>([]); // Can be drivers or restaurants

    // Loading states
    zonesLoadingState = signal<LoadingState>(LoadingState.IDLE);
    entitiesLoadingState = signal<LoadingState>(LoadingState.IDLE);
    payslipLoadingState = signal<LoadingState>(LoadingState.IDLE);

    // Computed properties
    isZonesLoading = computed(() => this.zonesLoadingState() === LoadingState.LOADING);
    isEntitiesLoading = computed(() => this.entitiesLoadingState() === LoadingState.LOADING);
    isPayslipLoading = computed(() => this.payslipLoadingState() === LoadingState.LOADING);
    hasZonesError = computed(() => this.zonesLoadingState() === LoadingState.ERROR);
    hasEntitiesError = computed(() => this.entitiesLoadingState() === LoadingState.ERROR);
    hasPayslipError = computed(() => this.payslipLoadingState() === LoadingState.ERROR);

    // Computed for dynamic labels
    entityLabel = computed(() => {
        return this.entityType() === 'employees' ? 'Livreurs' : 'Restaurants';
    });

    entitySingularLabel = computed(() => {
        return this.entityType() === 'employees' ? 'livreur' : 'restaurant';
    });

    entityIcon = computed(() => {
        return this.entityType() === 'employees' ? 'people' : 'restaurant';
    });

    entityPersonIcon = computed(() => {
        return this.entityType() === 'employees' ? 'person' : 'store';
    });

    constructor(private payService: PayService) {
        // Load zones on component initialization
        this.loadZones();

        // Effect to load entities when zone is selected or entity type changes
        effect(() => {
            const zone = this.selectedZone();
            const type = this.entityType();

            if (zone?.zoneId) {
                this.loadEntities(zone.zoneId, type);
            } else {
                // Clear entities when no zone is selected
                this.entities.set([]);
                this.selectedEntity.set(null);
                this.selected.emit(null);
            }
        });

        // Effect to reset everything when entity type changes
        effect(() => {
            this.entityType(); // Track entity type changes
            this.selectedZone.set(null);
            this.selectedEntity.set(null);
            this.entities.set([]);
            this.selected.emit(null);
        });
    }

    /**
     * Select an entity from the list and load their payslip
     */
    selectEntity(entity: any): void {
        this.selectedEntity.set(entity);
        this.loadEntityPayslip(entity.id);
    }

    /**
     * Load entity payslip for the last 30 days
     */
    private loadEntityPayslip(entityId: string): void {
        this.payslipLoadingState.set(LoadingState.LOADING);

        // Calculate dates: end date is today, start date is 30 days ago
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);

        // Format dates for API (YYYY-MM-DD)
        const formatDate = (date: Date): string => {
            return date.toISOString().split('T')[0];
        };

        const payslipMethod = this.entityType() === 'employees'
            ? this.payService.getPayslip(entityId, formatDate(startDate), formatDate(endDate))
            : this.payService.getRestaurantPayslip(entityId);

        payslipMethod
            .pipe(
                catchError(error => {
                    console.error('Error loading payslip:', error);
                    this.payslipLoadingState.set(LoadingState.ERROR);
                    this.selected.emit(null);
                    return of(null);
                }),
                finalize(() => {
                    if (this.payslipLoadingState() === LoadingState.LOADING) {
                        this.payslipLoadingState.set(LoadingState.SUCCESS);
                    }
                })
            )
            .subscribe((payslip: any | null) => {
                if (payslip) {
                    this.selected.emit(payslip);
                } else {
                    this.selected.emit(null);
                }
            });
    }

    /**
     * Retry loading payslip
     */
    retryLoadPayslip(): void {
        const entity = this.selectedEntity();
        if (entity) {
            this.loadEntityPayslip(entity.id);
        }
    }

    /**
     * Load available zones from the API
     */
    loadZones(): void {
        this.zonesLoadingState.set(LoadingState.LOADING);

        this.payService.getZones()
            .pipe(
                catchError(error => {
                    console.error('Error loading zones:', error);
                    this.zonesLoadingState.set(LoadingState.ERROR);
                    return of([]);
                }),
                finalize(() => {
                    if (this.zonesLoadingState() === LoadingState.LOADING) {
                        this.zonesLoadingState.set(LoadingState.SUCCESS);
                    }
                })
            )
            .subscribe((zones: any[]) => {
                this.zones.set(zones);
            });
    }

    /**
     * Retry loading zones
     */
    retryLoadZones(): void {
        this.loadZones();
    }

    /**
     * Handle zone selection
     */
    onZoneSelected(zoneId: string): void {
        const zone = this.zones().find(z => z.zoneId === zoneId);
        if (zone) {
            this.selectedZone.set(zone);
            // Clear previously selected entity and payslip
            this.selectedEntity.set(null);
            this.selected.emit(null);
        }
    }

    /**
     * Retry loading entities
     */
    retryLoadEntities(): void {
        const zone = this.selectedZone();
        if (zone?.zoneId) {
            this.loadEntities(zone.zoneId, this.entityType());
        }
    }

    /**
     * Load entities (drivers or restaurants) for the selected zone
     */
    private loadEntities(zoneId: string, entityType: EntityType): void {
        this.entitiesLoadingState.set(LoadingState.LOADING);
        this.entities.set([]); // Clear previous entities
        this.selectedEntity.set(null); // Clear selected entity
        this.selected.emit(null); // Clear payslip

        const loadMethod = entityType === 'employees'
            ? this.payService.getDriversByZone(zoneId)
            : this.payService.getRestaurantsByZone(zoneId);

        loadMethod
            .pipe(
                catchError(error => {
                    console.error(`Error loading ${entityType}:`, error);
                    this.entitiesLoadingState.set(LoadingState.ERROR);
                    return of([]);
                }),
                finalize(() => {
                    if (this.entitiesLoadingState() === LoadingState.LOADING) {
                        this.entitiesLoadingState.set(LoadingState.SUCCESS);
                    }
                })
            )
            .subscribe((entities: any[]) => {
                this.entities.set(entities);
            });
    }

}
