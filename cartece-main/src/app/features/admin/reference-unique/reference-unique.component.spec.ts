import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferenceUniqueComponent } from './reference-unique.component';

describe('ReferenceUniqueComponent', () => {
  let component: ReferenceUniqueComponent;
  let fixture: ComponentFixture<ReferenceUniqueComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReferenceUniqueComponent]
    });
    fixture = TestBed.createComponent(ReferenceUniqueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
