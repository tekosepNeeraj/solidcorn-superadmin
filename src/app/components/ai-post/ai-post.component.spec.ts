import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiPostComponent } from './ai-post.component';

describe('AiPostComponent', () => {
  let component: AiPostComponent;
  let fixture: ComponentFixture<AiPostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiPostComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AiPostComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
