import { TestBed } from '@angular/core/testing';

import { PayoutConfigService } from './payout-config.service';

describe('PayoutConfigService', () => {
  let service: PayoutConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PayoutConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
