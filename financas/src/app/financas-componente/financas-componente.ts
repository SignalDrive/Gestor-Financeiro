import { Component, OnInit, inject, } from '@angular/core';
import { FinancasService, Financa } from '../services/financas-service';
import { FormsModule } from '@angular/forms';
import { signal,computed } from '@angular/core';
import { DatePipe } from '@angular/common';

// Alexander da Silva Fernandes
// RA 251070

// Definição das categorias com cores
export const Categorias = [
  { nome: 'Salário', cor: '#FFE9A8' },
  { nome: 'Trabalho extra', cor: '#B8E0F6' },
  { nome: 'Alimentação', cor: '#C5EBC3' },
  { nome: 'Transporte', cor: '#B7C9F5' },
  { nome: 'Moradia', cor: '#FFD0A8' },
  { nome: 'Saúde', cor: '#F9C0C0' },
  { nome: 'Educação', cor: '#D9C2F0' },
  { nome: 'Lazer', cor: '#F7C6DE' },
  { nome: 'Outros', cor: '#D0D5DB' }
];


@Component({
  imports: [FormsModule, DatePipe],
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
  editandoId = signal<string | null>(null);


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

  salvar() {
  this.erro.set('');
  if (!this.descricao || !this.valor || !this.tipo || !this.categoria || !this.data) {
    this.erro.set('Preencha todos os campos e informe um valor maior que zero.');
    return;
  }

  const financa: Financa = {
    descricao: this.descricao,
    valor: this.valor,
    tipo: this.tipo,
    categoria: this.categoria,
    data: this.data
  };

  const id = this.editandoId();
  const requisicao = id ? this.api.atualizar(id, financa) : this.api.criar(financa);

  this.salvando.set(true);
  requisicao.subscribe({
    next: x => {
      this.financas.update(xs => id ? xs.map(i => i._id === id ? x : i) : [...xs, x]);
      this.salvando.set(false);
      this.limparFormulario();
    },
    error: e => {
      this.erro.set(e.error?.error ?? e.message ?? 'Falha ao salvar');
      this.salvando.set(false);
    }
  });
  }


  editar(f:Financa){
    this.editandoId.set(f._id ?? null);
    this.descricao = f.descricao;
    this.valor = f.valor;
    this.tipo = f.tipo;
    this.categoria = f.categoria;
    this.data = f.data.slice(0,10);
  }

  limparFormulario() {
  this.descricao = '';
  this.valor = 0;
  this.tipo = 'receita';
  this.categoria = '';
  this.data = '';
  this.editandoId.set(null);
  }

  cancelar() {
  this.limparFormulario();
  }


  excluir(id?: string){
    this.erro.set('');
    if(!id) return;
    this.api.excluir(id).subscribe({
      next: () => { this.financas.update(xs => xs.filter(x => x._id !== id));
        if (this.editandoId() === id) this.limparFormulario();
      },
      error: e => { this.erro.set(e.error?.error ?? e.message ?? 'Falha ao excluir');}
    });
  }


    // Função para calcular o total de receitas
    totalReceitas = computed(() =>
  this.financas().filter(f => f.tipo === 'receita').reduce((s, f) => s + f.valor, 0));
  totalDespesas = computed(() =>
  this.financas().filter(f => f.tipo === 'despesa').reduce((s, f) => s + f.valor, 0));
  saldo = computed(() => this.totalReceitas() - this.totalDespesas());

  filtroCategoria = signal('');
  financasFiltradas = computed(() => {
  const cat = this.filtroCategoria();
  return cat ? this.financas().filter(f => f.categoria === cat) : this.financas();
});

corDaCategoria(nome: string) {
  return this.categorias.find(c => c.nome === nome)?.cor ?? 'gray';
}

}
