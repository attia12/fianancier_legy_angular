import { Component, computed, effect, input, OnInit, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { DatePipe, DecimalPipe } from '@angular/common';
import { EntityType } from '../../../paylist/paylist.component';
import { SignaturePadComponent } from '../signature-pad/signature-pad.component';

@Component({
    selector: 'app-payroll-detail',
    imports: [
        MatIcon,
        DecimalPipe,
        SignaturePadComponent,

    ],
    templateUrl: './payroll-detail.component.html',
    standalone: true,
    styleUrl: './payroll-detail.component.scss',
})
export class PayrollDetailComponent {
    document = input<any | null>();
    entityType = input<EntityType>('employees');
    financierSignature = signal<string>('');
    hasSignature = computed(() => !!this.financierSignature());

    // Computed for dynamic labels and content
    entityTitle = computed(() => {
        return this.entityType() === 'employees' ? 'Fiche de Paie - Livreur' : 'Fiche de Commission - Restaurant';
    });

    entityIcon = computed(() => {
        return this.entityType() === 'employees' ? 'receipt_long' : 'restaurant_menu';
    });

    entityPersonIcon = computed(() => {
        return this.entityType() === 'employees' ? 'person' : 'store';
    });

    entityJobTitle = computed(() => {
        return this.entityType() === 'employees' ? 'Livreur' : 'Restaurant Partenaire';
    });

    statisticsTitle = computed(() => {
        return this.entityType() === 'employees' ? 'Statistiques de Livraison' : 'Résumé Financier';
    });

    statisticsIcon = computed(() => {
        return this.entityType() === 'employees' ? 'local_shipping' : 'account_balance';
    });

    emptyStateMessage = computed(() => {
        return this.entityType() === 'employees'
            ? 'Sélectionnez un livreur pour afficher sa fiche de paie'
            : 'Sélectionnez un restaurant pour afficher sa fiche de commission';
    });

    // Format the document data for display
    formattedData = computed(() => {
        const doc = this.document();
        if (!doc) return null;

        if (this.entityType() === 'restaurants') {
            // Restaurant-specific formatting
            return {
                ...doc,
                deliveryPersonName: doc.restaurantName || doc.name,
                periodStartFormatted: this.formatDate(doc.periodStart),
                periodEndFormatted: this.formatDate(doc.periodEnd),
                issueDate: this.formatDate(doc.generatedAt || new Date()),

                // Restaurant-specific fields
                totalRevenue: doc.totalRevenue || 0,
                totalCommission: doc.totalCommission || 0,
                netAmount: doc.netAmount || 0,

                // For display compatibility
                totalDeliveries: doc.totalOrders || doc.orderCount || 0,
                totalPayout: doc.totalRevenue || 0,
                bonus: 0, // Restaurants typically don't have bonuses in this context
                penalty: doc.netAmount < 0 ? Math.abs(doc.netAmount - (doc.totalRevenue - doc.totalCommission)) : 0,
                deductions: doc.totalCommission || 0,
                grossPayout: doc.totalRevenue || 0,
                netPayout: doc.netAmount || 0,
                averagePerOrder: doc.totalOrders ? (doc.totalRevenue || 0) / doc.totalOrders : 0,
                referenceNumber: doc.reference || this.generateReferenceNumber(),

                // Commission rate calculation
                commissionRate: doc.totalRevenue ? ((doc.totalCommission / doc.totalRevenue) * 100).toFixed(2) : '0',
                payoutStatus: doc.paid ? 'Payé' : 'En attente'
            };
        } else {
            // Employee-specific formatting (original logic)
            return {
                ...doc,
                deliveryPersonName: doc.deliveryPersonName || `${doc.firstname} ${doc.lastname}`,
                periodStartFormatted: this.formatDate(doc.periodStart),
                periodEndFormatted: this.formatDate(doc.periodEnd),
                issueDate: this.formatDate(doc.issueDate || new Date()),
                totalDeliveries: doc.totalDeliveries || 0,
                totalPayout: doc.totalPayout || 0,
                bonus: doc.bonus || 0,
                penalty: doc.penalty || 0,
                deductions: Math.abs(doc.penalty || 0),
                grossPayout: (doc.totalPayout || 0) + (doc.bonus || 0),
                netPayout: (doc.totalPayout || 0) + (doc.bonus || 0) + (doc.penalty || 0),
                averagePerDelivery: doc.totalDeliveries ? (doc.totalPayout || 0) / doc.totalDeliveries : 0,
                referenceNumber: doc.referenceNumber || this.generateReferenceNumber()
            };
        }
    });


    isSigningMode = signal<boolean>(false);
    signaturesLocked = signal<boolean>(false);



    private formatDate(date: string | Date): string {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    private generateReferenceNumber(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const prefix = this.entityType() === 'employees' ? 'EMP' : 'REST';
        return `${prefix}-${year}${month}${day}-${random}`;
    }

    printPayslip(): void {
        window.print();
    }



    toggleSigningMode(): void {
        this.isSigningMode.set(!this.isSigningMode());
    }





    onFinancierSignatureChange(signature: string): void {
        this.financierSignature.set(signature);
    }

    lockSignature(): void {
        if (this.hasSignature()) {
            this.signaturesLocked.set(true);
            this.isSigningMode.set(false);
            this.saveSignature();
        }
    }

    unlockSignature(): void {
        this.signaturesLocked.set(false);
        this.isSigningMode.set(true);
    }

    clearSignature(): void {
        if (!this.signaturesLocked()) {
            this.financierSignature.set('');
        }
    }

// Update the save method
    private saveSignature(): void {
        const signatureData = {
            documentId: this.document()?.id || this.document()?.reference,
            financierSignature: this.financierSignature(),
            signedAt: new Date().toISOString(),
            entityType: this.entityType()
        };

        console.log('Saving signature:', signatureData);
        // Call your service to save signature
        // this.payService.saveSignature(signatureData).subscribe(...);
    }

// Update the download method condition
    downloadSignedPDF(): void {
        if (this.hasSignature()) {
            console.log('Downloading signed PDF');
            // Implement PDF generation with signature
        }
    }
}
