import { Component, computed, Inject, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InvestissementService } from '../../../domain/services/investissement.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-edit-investment',
    imports: [
        MatIcon,
        ReactiveFormsModule,
        MatProgressSpinner,
    ],
    templateUrl: './edit-investment.component.html',
    standalone: true,
    styleUrl: './edit-investment.component.scss',
})
export class EditInvestmentComponent implements OnInit{
    investmentForm: FormGroup;
    isLoading = signal(false);
    investment: any;

    // Computed properties for derived fields
    derivedFields = computed(() => {
        if (!this.investment?.derivedFields) return [];
        return Object.entries(this.investment.derivedFields).map(([key, value]) => ({
            key,
            value,
            label: this.getFieldLabel(key)
        }));
    });

    constructor(
        private fb: FormBuilder,
        private investissementService: InvestissementService,
        private dialogRef: MatDialogRef<EditInvestmentComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.investment = data;
        console.log("Investment data received:", this.investment);
        this.investmentForm = this.createForm();
    }

    ngOnInit(): void {
        if (this.investment) {
            this.loadInvestmentData();
            console.log("Investment data loaded:", this.investment);
            // Add dynamic fields based on existing fieldValues
            if (this.investment.fieldValues) {
                this.addDynamicFields();
            }
        }
    }

    private createForm(): FormGroup {
        return this.fb.group({
            investorName: ['', [Validators.required, Validators.minLength(2)]],
            amount: ['', [Validators.required, Validators.min(0.01)]],
            email: ['', [Validators.required, Validators.email]],
            description: ['', [Validators.required, Validators.minLength(10)]]
        });
    }

    private addDynamicFields(): void {
        if (this.investment?.fieldValues) {
            Object.entries(this.investment.fieldValues).forEach(([key, value]) => {
                // Determine field type based on value
                const fieldType = this.getFieldTypeFromValue(value);
                const validators = [Validators.required]; // You can adjust this based on your needs

                if (fieldType === 'number') {
                    validators.push(Validators.min(0));
                }
                if (fieldType === 'email') {
                    validators.push(Validators.email);
                }

                this.investmentForm.addControl(key, this.fb.control(value, validators));
            });
        }
    }

    private getFieldTypeFromValue(value: any): string {
        if (typeof value === 'boolean') return 'boolean';
        if (typeof value === 'number') return 'number';
        if (typeof value === 'string') {
            // Check if it's an email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(value)) return 'email';
            // Check if it's a date
            if (!isNaN(Date.parse(value)) && value.includes('-')) return 'date';
        }
        return 'text';
    }

    private loadInvestmentData(): void {
        if (this.investment) {
            this.investmentForm.patchValue({
                investorName: this.investment.investorName,
                amount: this.investment.amount,
                email: this.investment.email,
                description: this.investment.description
            });
        }
    }

    onSubmit(): void {
        if (this.investmentForm.valid && this.investment?.id) {
            this.isLoading.set(true);

            // Extract field values for the investment
            const fieldValues: any = {};
            if (this.investment.fieldValues) {
                Object.keys(this.investment.fieldValues).forEach(key => {
                    const value = this.investmentForm.get(key)?.value;
                    if (value !== undefined && value !== null && value !== '') {
                        fieldValues[key] = value;
                    }
                });
            }

            const updatedInvestment = {
                id: this.investment.id,
                ref: this.investment.ref,
                date: this.investment.date,
                investorName: this.investmentForm.get('investorName')?.value,
                amount: this.investmentForm.get('amount')?.value,
                email: this.investmentForm.get('email')?.value,
                description: this.investmentForm.get('description')?.value,
                fieldValues: fieldValues,
                typeId: this.investment.typeId
            };

            console.log("Update request payload:", updatedInvestment);

            this.investissementService.updateInvestment(this.investment.id, updatedInvestment)
                .subscribe({
                    next: (response) => {
                        this.isLoading.set(false);
                        this.dialogRef.close(response);

                        Swal.fire({
                            title: 'Succès!',
                            text: 'Investissement mis à jour avec succès!',
                            icon: 'success',
                            confirmButtonColor: '#FF680D'
                        });
                    },
                    error: (error) => {
                        this.isLoading.set(false);
                        console.error('Error updating investment:', error);

                        let errorMessage = 'Erreur lors de la mise à jour de l\'investissement';
                        if (error.error?.message) {
                            errorMessage = error.error.message;
                        } else if (error.message) {
                            errorMessage = error.message;
                        }

                        Swal.fire({
                            title: 'Erreur!',
                            text: errorMessage,
                            icon: 'error',
                            confirmButtonColor: '#FF680D'
                        });
                    }
                });
        } else {
            this.markFormGroupTouched();
        }
    }

    cancel(): void {
        this.dialogRef.close();
    }

    close(): void {
        this.dialogRef.close();
    }

    private markFormGroupTouched(): void {
        Object.keys(this.investmentForm.controls).forEach(key => {
            const control = this.investmentForm.get(key);
            control?.markAsTouched();
        });
    }

    getDynamicFields(): any[] {
        if (!this.investment?.fieldValues) return [];
        return Object.entries(this.investment.fieldValues).map(([key, value]) => ({
            key,
            value,
            type: this.getFieldTypeFromValue(value),
            label: this.getFieldLabel(key),
            required: true // You can adjust this based on your needs
        }));
    }

    getFieldLabel(key: string): string {
        // Convert camelCase to readable format
        return key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
    }

    getFieldType(field: any): string {
        const typeMap: { [key: string]: string } = {
            'text': 'text',
            'number': 'number',
            'email': 'email',
            'date': 'date',
            'boolean': 'checkbox'
        };
        return typeMap[field.type] || 'text';
    }
}
