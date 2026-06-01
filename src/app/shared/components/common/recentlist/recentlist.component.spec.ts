import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecentlistComponent } from './recentlist.component';

describe('RecentlistComponent', () => {
  let component: RecentlistComponent;
  let fixture: ComponentFixture<RecentlistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecentlistComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RecentlistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
