import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FinancasComponente } from './financas-componente';

describe('FinancasComponente', () => {
  let component: FinancasComponente;
  let fixture: ComponentFixture<FinancasComponente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinancasComponente],
    }).compileComponents();

    fixture = TestBed.createComponent(FinancasComponente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
