import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Alimento,
  HistoricoResposta,
  ItemRefeicao,
  PreferenciaUsuario,
  Refeicao
} from './models/diario.model';

@Injectable({
  providedIn: 'root'
})
export class DiarioService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5077/api';

  // --- Alimentos ---
  listarAlimentos(categoria?: string, busca?: string, favorito?: boolean): Observable<Alimento[]> {
    let params = new HttpParams();
    if (favorito) {
      params = params.set('favorito', 'true');
    } else if (categoria && categoria !== 'Todos') {
      params = params.set('categoria', categoria);
    }
    if (busca && busca.trim() !== '') {
      params = params.set('busca', busca.trim());
    }
    return this.http.get<Alimento[]>(`${this.apiUrl}/alimentos`, { params });
  }

  verificarUsoAlimento(id: number): Observable<{ totalRegistros: number }> {
    return this.http.get<{ totalRegistros: number }>(`${this.apiUrl}/alimentos/${id}/uso`);
  }

  criarAlimento(dados: Omit<Alimento, 'id'>): Observable<Alimento> {
    return this.http.post<Alimento>(`${this.apiUrl}/alimentos`, dados);
  }

  atualizarAlimento(id: number, dados: Alimento): Observable<Alimento> {
    return this.http.put<Alimento>(`${this.apiUrl}/alimentos/${id}`, dados);
  }

  alternarFavorito(id: number): Observable<Alimento> {
    return this.http.patch<Alimento>(`${this.apiUrl}/alimentos/${id}/favorito`, {});
  }

  excluirAlimento(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/alimentos/${id}`);
  }

  // --- Diário e Refeições ---
  obterDia(data: string): Observable<Refeicao[]> {
    const params = new HttpParams().set('data', data);
    return this.http.get<Refeicao[]>(`${this.apiUrl}/diario`, { params });
  }

  criarRefeicao(data: string, nome: string, ehExtra = true): Observable<Refeicao> {
    return this.http.post<Refeicao>(`${this.apiUrl}/diario/refeicoes`, {
      data,
      nome,
      ehExtra
    });
  }

  excluirRefeicao(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/diario/refeicoes/${id}`);
  }

  adicionarItem(refeicaoId: number, alimentoId: number, pesoGramas: number): Observable<ItemRefeicao> {
    return this.http.post<ItemRefeicao>(`${this.apiUrl}/diario/itens`, {
      refeicaoId,
      alimentoId,
      pesoGramas
    });
  }

  atualizarPesoItem(id: number, pesoGramas: number): Observable<ItemRefeicao> {
    return this.http.put<ItemRefeicao>(`${this.apiUrl}/diario/itens/${id}`, {
      pesoGramas
    });
  }

  excluirItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/diario/itens/${id}`);
  }

  copiarRefeicao(destinoId: number, dataOrigem: string, nomeOrigem: string): Observable<Refeicao> {
    return this.http.post<Refeicao>(`${this.apiUrl}/diario/refeicoes/${destinoId}/copiar-de`, {
      dataOrigem,
      nomeOrigem
    });
  }

  // --- Histórico ---
  obterHistorico(dias: number, dataFinal: string): Observable<HistoricoResposta> {
    const params = new HttpParams()
      .set('dias', String(dias))
      .set('dataFinal', dataFinal);
    return this.http.get<HistoricoResposta>(`${this.apiUrl}/historico`, { params });
  }

  // --- Preferências e Metas ---
  obterPreferencias(): Observable<PreferenciaUsuario> {
    return this.http.get<PreferenciaUsuario>(`${this.apiUrl}/preferencias`);
  }

  salvarPreferencias(dados: PreferenciaUsuario): Observable<PreferenciaUsuario> {
    return this.http.put<PreferenciaUsuario>(`${this.apiUrl}/preferencias`, dados);
  }
}
