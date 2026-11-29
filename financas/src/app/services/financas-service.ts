
import {Injectable,inject} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Financa {
  _id?: string;
  descricao: string;
  valor: number;
  tipo: 'receita' | 'despesa';
  categoria: string;
  data: string;
}

// O Angular novo gera @Service(), que equivale ao @Injectable({providedIn: 'root'}) usado nas aulas. Mantive o @Injectable

@Injectable({
  providedIn: 'root'
})
export class FinancasService {

  private http = inject(HttpClient);
  private base = `http://localhost:3000/financas`;

  listar(): Observable<Financa[]>{
    return this.http.get<Financa[]>(this.base);
  }
  buscarPorId(id:string): Observable<Financa>{
    return this.http.get<Financa>(`{this.base}/${id}`);
  }
  criar(Financa: Financa): Observable<Financa> {
    return this.http.post<Financa>(this.base, Financa);
  }
  atualizar(id: string, Financa: Financa): Observable<Financa> {
    return this.http.put<Financa>(`${this.base}/${id}`, Financa);
  }
  excluir(id:string){
    return this.http.delete(`${this.base}/${id}`);
  }
}




