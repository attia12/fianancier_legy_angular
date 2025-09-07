import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatsCardPaymentComponent } from './stats-card-payment.component';

describe('StatsCardPaymentComponent', () => {
  let component: StatsCardPaymentComponent;
  let fixture: ComponentFixture<StatsCardPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatsCardPaymentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatsCardPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
