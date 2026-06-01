import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddrolespermissionsComponent } from './addrolespermissions.component';

describe('AddrolespermissionsComponent', () => {
  let component: AddrolespermissionsComponent;
  let fixture: ComponentFixture<AddrolespermissionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddrolespermissionsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AddrolespermissionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
