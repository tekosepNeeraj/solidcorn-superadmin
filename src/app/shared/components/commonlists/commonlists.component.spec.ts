import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommonlistsComponent } from './commonlists.component';

describe('CommonlistsComponent', () => {
  let component: CommonlistsComponent;
  let fixture: ComponentFixture<CommonlistsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonlistsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CommonlistsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
