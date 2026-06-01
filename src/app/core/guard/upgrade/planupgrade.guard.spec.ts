import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { planupgradeGuard } from './planupgrade.guard';

describe('planupgradeGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => planupgradeGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
