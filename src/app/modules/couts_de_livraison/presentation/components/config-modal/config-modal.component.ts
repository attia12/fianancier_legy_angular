import { Component, Inject, OnInit } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PayoutConfigService } from '../../../domain/services/payout-config.service';
import { ToastService } from '../../../../../../common/services/toast.service';
import { NgIf } from '@angular/common';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';

@Component({
    selector: 'app-config-modal',
    imports: [
        MatIcon,
        NgIf,
        MatButton,
        MatFormField,
        MatInput,
        ReactiveFormsModule,
        MatIconButton,
        MatLabel
    ],
    templateUrl: './config-modal.component.html',
    standalone: true,
    styleUrl: './config-modal.component.scss',
})
export class ConfigModalComponent implements OnInit{
    configForm: FormGroup;
    isLoading = false;
    configs: any[] = [];
    selectedConfigId: string = '';

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<ConfigModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private payoutConfigService: PayoutConfigService,
        private toastService: ToastService
    ) {
        this.configForm = this.fb.group({
            bonusAmount: [0, [Validators.required, Validators.min(0)]],
            bonusThreshold: [0, [Validators.required, Validators.min(0)]],
            penaltyPerRefusal: [0, [Validators.required, Validators.min(0)]],
            baseDeliveryFee: [0, [Validators.required, Validators.min(0)]],
            weatherFee: [0, [Validators.required, Validators.min(0)]],
            driverCostPerKm: [0, [Validators.required, Validators.min(0)]],
            clientCostPerKm: [0, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnInit() {
        this.loadAllConfigs();
    }

    private loadAllConfigs(forceRefresh: boolean = false) {
        this.isLoading = true;

        // Use forceRefresh parameter to control cache behavior
        this.payoutConfigService.getAllPayoutConfigs(forceRefresh).subscribe({
            next: (configs) => {
                this.configs = configs;
                this.isLoading = false;

                // If we have configs, use the first one or find a default one
                if (configs.length > 0) {
                    const defaultConfig = configs[0]; // You can add logic to find a specific default config
                    this.selectedConfigId = defaultConfig.id;
                    this.configForm.patchValue({
                        bonusAmount: defaultConfig.bonusAmount,
                        bonusThreshold: defaultConfig.bonusThreshold,
                        penaltyPerRefusal: defaultConfig.penaltyPerRefusal,
                        baseDeliveryFee: defaultConfig.baseDeliveryFee,
                        weatherFee: defaultConfig.weatherFee,
                        driverCostPerKm: defaultConfig.driverCostPerKm,
                        clientCostPerKm: defaultConfig.clientCostPerKm
                    });
                }
            },
            error: (error) => {
                this.isLoading = false;
                this.toastService.error('Erreur lors du chargement des configurations');
                console.error('Error loading configs:', error);
            }
        });
    }




    closeModal() {
        this.dialogRef.close();
    }

    updateConfig() {
        if (this.configForm.valid && this.selectedConfigId) {
            this.isLoading = true;
            const updatedConfig = this.configForm.value;

            this.payoutConfigService.updatePayoutConfig(this.selectedConfigId, updatedConfig)
                .subscribe({
                    next: (response) => {
                        this.isLoading = false;
                        this.toastService.success('Configuration mise à jour avec succès!');

                        // Optionally reload configs to reflect the update
                        // this.loadAllConfigs(true);

                        this.dialogRef.close(response);
                    },
                    error: (error) => {
                        this.isLoading = false;
                        this.toastService.error('Erreur lors de la mise à jour de la configuration');
                        console.error('Update error:', error);
                    }
                });
        } else {
            this.toastService.warning('Veuillez remplir tous les champs requis');
        }
    }
}
