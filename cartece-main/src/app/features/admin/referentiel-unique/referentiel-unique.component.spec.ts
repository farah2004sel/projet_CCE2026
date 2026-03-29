import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReferentielUniqueComponent } from './referentiel-unique.component';

describe('ReferentielUniqueComponent', () => {
  let component: ReferentielUniqueComponent;
  let fixture: ComponentFixture<ReferentielUniqueComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ReferentielUniqueComponent]
    });
    fixture = TestBed.createComponent(ReferentielUniqueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
