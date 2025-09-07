import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayoutDetailsModalComponent } from './payout-details-modal.component';

describe('PayoutDetailsModalComponent', () => {
  let component: PayoutDetailsModalComponent;
  let fixture: ComponentFixture<PayoutDetailsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayoutDetailsModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayoutDetailsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
