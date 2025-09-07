import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestmentTypeDetailsComponent } from './investment-type-details.component';

describe('InvestmentTypeDetailsComponent', () => {
  let component: InvestmentTypeDetailsComponent;
  let fixture: ComponentFixture<InvestmentTypeDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvestmentTypeDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvestmentTypeDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
