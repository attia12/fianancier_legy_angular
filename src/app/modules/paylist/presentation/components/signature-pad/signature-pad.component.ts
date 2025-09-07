import { AfterViewInit, Component, ElementRef, input, OnDestroy, output, ViewChild } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import SignaturePad from 'signature_pad';

@Component({
    selector: 'app-signature-pad',
    imports: [
        MatIcon,
        MatIconButton,
    ],
    templateUrl: './signature-pad.component.html',
    standalone: true,
    styleUrl: './signature-pad.component.scss',
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
    @ViewChild('signatureCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

    label = input<string>('Signature');
    width = input<number>(400);
    height = input<number>(150);
    disabled = input<boolean>(false);
    initialSignature = input<string>('');

    signatureChange = output<string>();
    signatureStart = output<void>();
    signatureEnd = output<void>();

    private signaturePad!: SignaturePad;
    private history: string[] = [];
    canUndo = false;

    ngAfterViewInit(): void {
        this.initSignaturePad();
        if (this.initialSignature()) {
            this.loadSignature(this.initialSignature());
        }
        // Force resize to fix canvas scaling issues on high-DPI screens
        this.resizeCanvas();
        window.addEventListener('resize', this.resizeCanvas.bind(this));
    }

    ngOnDestroy(): void {
        if (this.signaturePad) {
            this.signaturePad.off();
        }
        window.removeEventListener('resize', this.resizeCanvas.bind(this));
    }

    private initSignaturePad(): void {
        const canvas = this.canvasRef.nativeElement;
        this.signaturePad = new SignaturePad(canvas, {
            backgroundColor: 'rgba(255,255,255,1)',
            penColor: 'rgb(0, 0, 0)',
            minWidth: 1,
            maxWidth: 2.5,
        });

        // Add event listeners separately
        this.signaturePad.addEventListener('beginStroke', () => {
            this.signatureStart.emit();
            this.saveToHistory();
        });

        this.signaturePad.addEventListener('endStroke', () => {
            this.signatureEnd.emit();
            this.emitSignature();
            this.updateUndoState();
        });

        if (this.disabled()) {
            this.signaturePad.off();
        } else {
            this.signaturePad.on(); // Explicitly enable drawing events
        }
    }
    private resizeCanvas(): void {
        const canvas = this.canvasRef.nativeElement;
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = this.width() * ratio;
        canvas.height = this.height() * ratio;
        canvas.getContext('2d')?.scale(ratio, ratio);
        if (!this.signaturePad.isEmpty()) {
            this.signaturePad.clear(); // Redraw if needed
            this.signaturePad.fromDataURL(this.getSignatureData());
        }
    }

    private saveToHistory(): void {
        if (!this.signaturePad.isEmpty()) {
            this.history.push(this.signaturePad.toDataURL());
            if (this.history.length > 10) { // Keep only last 10 states
                this.history.shift();
            }
        }
    }

    private updateUndoState(): void {
        this.canUndo = this.history.length > 0;
    }

    private emitSignature(): void {
        if (!this.signaturePad.isEmpty()) {
            this.signatureChange.emit(this.signaturePad.toDataURL());
        } else {
            this.signatureChange.emit('');
        }
    }

    clear(): void {
        if (this.disabled()) return;

        this.signaturePad.clear();
        this.history = [];
        this.canUndo = false;
        this.signatureChange.emit('');
    }

    undo(): void {
        if (this.disabled() || !this.canUndo) return;

        if (this.history.length > 0) {
            const previousState = this.history.pop();
            this.signaturePad.clear();

            if (this.history.length > 0) {
                this.loadSignature(this.history[this.history.length - 1]);
            }

            this.updateUndoState();
            this.emitSignature();
        }
    }

    loadSignature(dataURL: string): void {
        if (dataURL) {
            this.signaturePad.fromDataURL(dataURL);
        }
    }

    getSignatureData(): string {
        return this.signaturePad.isEmpty() ? '' : this.signaturePad.toDataURL();
    }

    isEmpty(): boolean {
        return this.signaturePad.isEmpty();
    }

}
