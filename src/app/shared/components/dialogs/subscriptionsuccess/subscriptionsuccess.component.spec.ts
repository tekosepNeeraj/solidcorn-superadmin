import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubscriptionsuccessComponent } from './subscriptionsuccess.component';

describe('SubscriptionsuccessComponent', () => {
  let component: SubscriptionsuccessComponent;
  let fixture: ComponentFixture<SubscriptionsuccessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubscriptionsuccessComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SubscriptionsuccessComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
