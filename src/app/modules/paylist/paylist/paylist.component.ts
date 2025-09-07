import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PayrollListComponent } from '../presentation/components/payroll-list/payroll-list.component';
import { PayrollDetailComponent } from '../presentation/components/payroll-detail/payroll-detail.component';
export type EntityType = 'employees' | 'restaurants';
@Component({
    selector: 'app-paylist',
    imports: [
        PayrollListComponent,
        PayrollDetailComponent,
    ],
    templateUrl: './paylist.component.html',
    standalone: true,
    styleUrl: './paylist.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush

})
export class PaylistComponent {
    selectedPeriod = signal<any | null>(null);
    selectedEntityType = signal<EntityType>('employees');

    entityTypes = [
        { value: 'employees' as EntityType, label: 'Employés' },
        { value: 'restaurants' as EntityType, label: 'Restaurants' }
    ];

    setSelectedPeriod(value: any) {
        this.selectedPeriod.set(value);
        console.log("------------------", value);
    }

    onEntityTypeChange(entityType: EntityType) {
        this.selectedEntityType.set(entityType);
        // Reset selected period when changing entity type
        this.selectedPeriod.set(null);
    }

}
