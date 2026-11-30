import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FinancasComponente } from './financas-componente/financas-componente';

@Component({
  imports: [RouterOutlet, FinancasComponente],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('financas');
}
