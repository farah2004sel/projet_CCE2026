import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercantsComponent } from './commercants.component';

describe('CommercantsComponent', () => {
  let component: CommercantsComponent;
  let fixture: ComponentFixture<CommercantsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CommercantsComponent]
    });
    fixture = TestBed.createComponent(CommercantsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
