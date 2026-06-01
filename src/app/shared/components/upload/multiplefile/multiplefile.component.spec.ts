import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiplefileComponent } from './multiplefile.component';

describe('MultiplefileComponent', () => {
  let component: MultiplefileComponent;
  let fixture: ComponentFixture<MultiplefileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiplefileComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MultiplefileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
