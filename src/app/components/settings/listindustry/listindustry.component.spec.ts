import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListindustryComponent } from './listindustry.component';

describe('ListindustryComponent', () => {
  let component: ListindustryComponent;
  let fixture: ComponentFixture<ListindustryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListindustryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListindustryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
