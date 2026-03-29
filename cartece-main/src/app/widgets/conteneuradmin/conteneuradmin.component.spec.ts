import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConteneuradminComponent } from './conteneuradmin.component';

describe('ConteneuradminComponent', () => {
  let component: ConteneuradminComponent;
  let fixture: ComponentFixture<ConteneuradminComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ConteneuradminComponent]
    });
    fixture = TestBed.createComponent(ConteneuradminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
