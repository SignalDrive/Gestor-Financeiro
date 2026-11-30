import { Component, OnInit, inject, } from '@angular/core';
import { FinancasService, Financa } from '../services/financas-service';
import { FormsModule } from '@angular/forms';
import { signal } from '@angular/core';
import { DatePipe } from '@angular/common';



// export para fazer o grafico de pizza
export const Categorias = [
  { nome: 'Salário', cor: 'yellow' },
  { nome: 'Trabalho extra', cor: 'lightblue' },
  { nome: 'Alimentação', cor: 'lightgreen' },
  { nome: 'Transporte', cor: 'blue' },
  { nome: 'Moradia', cor: 'orange' },
  { nome: 'Saúde', cor: 'lightcoral' },
  { nome: 'Educação', cor: 'purple' },
  { nome: 'Lazer', cor: 'pink' },
  { nome: 'Outros', cor: 'gray' }
];

@Component({
  imports: [FormsModule],
  selector: 'app-financas-componente',
  styleUrl: './financas-componente.css',
  standalone: true,
  templateUrl: './financas-componente.html',
})
export class FinancasComponente implements OnInit {

  categorias = Categorias;

  private api = inject(FinancasService);

  financas =signal<Financa[]>([]);
  carregando = signal(false);
  salvando = signal(false);
  erro = signal('');

// Binding para o forms
  descricao = '';
  valor = 0;
  tipo: 'receita' | 'despesa' = 'receita';
  categoria = '';
  data = '';

  ngOnInit() { this.carregar();}

  carregar() {
    this.erro.set('');
    this.carregando.set(true);
    this.api.listar().subscribe({
      next: xs =>{ this.financas.set(xs); this.carregando.set(false);},
      error: e => {this.erro.set(e.error?.error ?? e.message ?? 'Falha no carregamento');
        this.carregando.set(false);}
    });
  }

  criar(){
    this.erro.set('');
    if(!this.descricao || !this.valor || !this.tipo || !this.categoria || !this.data){
      this.erro.set('Preencha todos os campos e informe um valor maior que zero.');
      return; }

    const financa: Financa = {
      descricao: this.descricao,
      valor: this.valor,
      tipo: this.tipo,
      categoria: this.categoria,
      data: this.data
    };

    this.salvando.set(true);
    this.api.criar(financa).subscribe({
      next: x => {
        this.financas.update(xs => [...xs, x]);
        this.salvando.set(false);

        // limpeza do formulário
        this.descricao = '';
        this.valor = 0;
        this.tipo = 'receita';
        this.categoria = '';
        this.data = '';
      },
      error: e => {
        this.erro.set(e.error?.error ?? e.message ?? 'Falha ao salvar');
        this.salvando.set(false);
      }
    });
  }

  excluir(id?: string){
    this.erro.set('');
    if(!id) return;
    this.api.excluir(id).subscribe({
      next: () => { this.financas.update(xs => xs.filter(x => x._id !== id));},
      error: e => { this.erro.set(e.error?.error ?? e.message ?? 'Falha ao excluir');}
    });
  }


}
