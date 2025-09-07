import { Component, computed, Inject, signal } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TypesDinvestissementService } from '../../../domain/services/types-dinvestissement.service';
import Swal from 'sweetalert2';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { MatCheckbox } from '@angular/material/checkbox';
import { ToastService } from '../../../../../../common/services/toast.service';

@Component({
    selector: 'app-investment-type-details',
    imports: [
        MatButton,
        MatIcon,
        MatIconButton,
        MatInput,
        ReactiveFormsModule,
        MatSelect,
        MatCheckbox,
        MatOption,
    ],
    templateUrl: './investment-type-details.component.html',
    standalone: true,
    styleUrl: './investment-type-details.component.scss',
})
export class InvestmentTypeDetailsComponent {
    fieldsCount = computed(() => {
        return this.data.fields ? Object.keys(this.data.fields).length : 0;
    });

    derivedFormulasCount = computed(() => {
        return this.data.derivedFieldFormulas ? Object.keys(this.data.derivedFieldFormulas).length : 0;
    });

    fieldsEntries = computed(() => {
        return this.data.fields ? Object.entries(this.data.fields).map(([key, value]) => ({ key, value })) : [];
    });

    derivedFormulasEntries = computed(() => {
        return this.data.derivedFieldFormulas ? Object.entries(this.data.derivedFieldFormulas).map(([key, value]) => ({ key, value })) : [];
    });

    isEditMode = signal(false);
    editForm: FormGroup;

    fieldTypes = [
        { value: 'string', label: 'Texte' },
        { value: 'number', label: 'Nombre' },
        { value: 'boolean', label: 'Booléen' },
        { value: 'date', label: 'Date' },
        { value: 'email', label: 'Email' },
        { value: 'url', label: 'URL' }
    ];

    constructor(
        private fb: FormBuilder,
        private typesDinvestissementService: TypesDinvestissementService,
        public dialogRef: MatDialogRef<InvestmentTypeDetailsComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private toastService: ToastService,
    ) {
        this.editForm = this.fb.group({
            id: [this.data.id],
            name: [this.data.name, Validators.required],
            processorClassName: [this.data.processorClassName],
            fields: this.fb.array([]),
            derivedFieldFormulas: this.fb.array([])
        });

        this.initializeFormArrays();
    }

    get fieldsFormArray(): FormArray {
        return this.editForm.get('fields') as FormArray;
    }

    get derivedFormulasFormArray(): FormArray {
        return this.editForm.get('derivedFieldFormulas') as FormArray;
    }

    private initializeFormArrays() {
        // Initialize fields form array
        if (this.data.fields) {
            Object.entries(this.data.fields).forEach(([key, value]: [string, any]) => {
                this.fieldsFormArray.push(this.createFieldFormGroup(key, value));
            });
        }

        // Initialize derived formulas form array
        if (this.data.derivedFieldFormulas) {
            Object.entries(this.data.derivedFieldFormulas).forEach(([key, value]: [string, any]) => {
                this.derivedFormulasFormArray.push(this.createFormulaFormGroup(key, value));
            });
        }
    }

    private createFieldFormGroup(key: string, value: any): FormGroup {
        return this.fb.group({
            key: [key, Validators.required],
            label: [value.label, Validators.required],
            type: [value.type, Validators.required],
            required: [value.required || false]
        });
    }

    private createFormulaFormGroup(key: string, value: string): FormGroup {
        return this.fb.group({
            key: [key, Validators.required],
            formula: [value, Validators.required]
        });
    }

    addField() {
        this.fieldsFormArray.push(this.createFieldFormGroup('', { label: '', type: 'string', required: false }));
    }

    removeField(index: number) {
        this.fieldsFormArray.removeAt(index);
    }

    addFormula() {
        this.derivedFormulasFormArray.push(this.createFormulaFormGroup('', ''));
    }

    removeFormula(index: number) {
        this.derivedFormulasFormArray.removeAt(index);
    }

    onClose(): void {
        this.dialogRef.close();
    }

    getFieldTypeLabel(type: string): string {
        const typeLabels: { [key: string]: string } = {
            'string': 'Texte',
            'number': 'Nombre',
            'boolean': 'Booléen',
            'date': 'Date',
            'email': 'Email',
            'url': 'URL'
        };
        return typeLabels[type] || type;
    }

    onEdit() {
        this.isEditMode.set(true);
    }

    onSave() {
        if (this.editForm.valid) {
            const formValue = this.editForm.value;

            // Transform fields array back to object
            const fieldsObject: any = {};
            formValue.fields.forEach((field: any) => {
                fieldsObject[field.key] = {
                    label: field.label,
                    type: field.type,
                    required: field.required
                };
            });

            // Transform formulas array back to object
            const formulasObject: any = {};
            formValue.derivedFieldFormulas.forEach((formula: any) => {
                formulasObject[formula.key] = formula.formula;
            });

            const updatedData = {
                id: formValue.id,
                name: formValue.name,
                processorClassName: formValue.processorClassName,
                fields: fieldsObject,
                derivedFieldFormulas: formulasObject
            };

            this.typesDinvestissementService.updateInvestmentType(updatedData.id, updatedData).subscribe({
                next: (response) => {
                    console.log('Investment type updated successfully', response);
                    this.data = response; // Update local data
                    this.isEditMode.set(false);
                    this.toastService.success(
                        'Le type d\'investissement a été mis à jour avec succès.',
                        'Mise à jour réussie'
                    );
                    this.dialogRef.close({ updated: true, data: response });
                },
                error: (error) => {
                    console.error('Error updating investment type:', error);
                    // Swal.fire('Erreur!', 'Une erreur est survenue lors de la mise à jour.', 'error');
                    this.toastService.error(
                        'Une erreur est survenue lors de la mise à jour. Veuillez réessayer.',
                        'Erreur de mise à jour'
                    );
                }
            });
        }
    }

    onCancel() {
        // Reset form arrays
        this.fieldsFormArray.clear();
        this.derivedFormulasFormArray.clear();

        // Re-initialize form
        this.editForm.patchValue({
            id: this.data.id,
            name: this.data.name,
            processorClassName: this.data.processorClassName
        });

        this.initializeFormArrays();
        this.isEditMode.set(false);
    }

    onDelete() {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: 'Cette action ne peut pas être annulée!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#FF680D',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                this.typesDinvestissementService.deleteInvestmentType(this.data.id).subscribe({
                    next: () => {
                        Swal.fire('Supprimé!', 'Le type d\'investissement a été supprimé.', 'success');
                        this.dialogRef.close({ deleted: true, id: this.data.id });
                    },
                    error: (error) => {
                        console.error('Error deleting investment type:', error);
                        Swal.fire('Erreur!', 'Une erreur est survenue lors de la suppression.', 'error');
                    }
                });
            }
        });
    }


}
