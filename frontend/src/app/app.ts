import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Alimento,
  CATEGORIAS_ALIMENTO,
  HistoricoResposta,
  ItemRefeicao,
  PreferenciaUsuario,
  REFEICOES_DISPONIVEIS,
  Refeicao
} from './models/diario.model';
import { DiarioService } from './diario.service';

type AbaAtiva = 'diario' | 'alimentos' | 'historico' | 'metas';

interface MacroResumo {
  calorias: number;
  proteinas: number;
  carboidratos: number;
  gorduras: number;
}

interface ItemRemovido {
  refeicaoId: number;
  alimentoId: number;
  pesoGramas: number;
  nome: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private diarioService = inject(DiarioService);
  private toastTimer: number | null = null;

  // Navegação e datas
  readonly dataHoje = this.formatarDataISO(new Date());
  abaAtiva = signal<AbaAtiva>('diario');
  dataAtual = signal<string>(this.dataHoje);

  // Dados da API
  alimentos = signal<Alimento[]>([]);
  refeicoes = signal<Refeicao[]>([]);
  historico = signal<HistoricoResposta | null>(null);
  preferencias = signal<PreferenciaUsuario>({
    id: 1,
    metaCalorias: 2000,
    modoMacros: 'gramas',
    metaProteinas: 120,
    metaCarboidratos: 250,
    metaGorduras: 60,
    refeicoesPadrao: 'Café da Manhã|Almoço|Lanche|Jantar'
  });

  // Listas estáticas
  readonly categoriasAlimento = CATEGORIAS_ALIMENTO;
  readonly filtrosAlimento = ['Todos', 'Favoritos', ...CATEGORIAS_ALIMENTO];
  readonly refeicoesDisponiveis = REFEICOES_DISPONIVEIS;
  readonly sugestoesExtra = ['Ceia', 'Pré-treino', 'Pós-treino', 'Lanche da Tarde', 'Colação'];

  // Filtros da tela Meus Alimentos
  filtroCategoriaAlimento = signal<string>('Todos');
  buscaAlimento = signal<string>('');

  // Menu "..." aberto no card de refeição
  menuRefeicaoAbertoId = signal<number | null>(null);

  // Histórico
  periodoHistorico = signal<7 | 30>(7);

  // Estado da tela Metas e Preferências
  metaCaloriasTexto = signal<string>('2000');
  modoMacros = signal<'gramas' | 'porcentagem'>('gramas');
  metaProtTexto = signal<string>('120');
  metaCarbTexto = signal<string>('250');
  metaGordTexto = signal<string>('60');
  pctProtTexto = signal<string>('24');
  pctCarbTexto = signal<string>('50');
  pctGordTexto = signal<string>('26');
  refeicoesPadraoSel = signal<string[]>(['Café da Manhã', 'Almoço', 'Lanche', 'Jantar']);
  salvandoMetas = signal<boolean>(false);
  erroMetas = signal<string>('');
  sucessoMetas = signal<string>('');

  // Modal: Calculadora de Porções
  calcAberto = signal<boolean>(false);
  calcEditandoItemId = signal<number | null>(null);
  calcRefeicaoId = signal<number | null>(null);
  calcBusca = signal<string>('');
  calcDropdownAberto = signal<boolean>(false);
  calcAlimentoSel = signal<Alimento | null>(null);
  calcPesoTexto = signal<string>('');
  calcErro = signal<string>('');
  calcSalvando = signal<boolean>(false);
  private retornarParaCalculadora = false;

  // Modal: Novo / Editar Alimento
  alimentoModalAberto = signal<boolean>(false);
  editandoAlimentoId = signal<number | null>(null);
  alimentoNome = signal<string>('');
  alimentoCategoria = signal<string>('Proteínas');
  alimentoCal = signal<string>('');
  alimentoProt = signal<string>('');
  alimentoCarb = signal<string>('');
  alimentoGord = signal<string>('');
  alimentoFibras = signal<string>('');
  alimentoPorcaoNome = signal<string>('');
  alimentoPorcaoGramas = signal<string>('');
  alimentoObs = signal<string>('');
  alimentoFavorito = signal<boolean>(false);
  alimentoErro = signal<string>('');
  alimentoSalvando = signal<boolean>(false);

  // Modal: Refeição Extra
  extraModalAberto = signal<boolean>(false);
  extraNome = signal<string>('');
  extraErro = signal<string>('');

  // Modal: Copiar Refeição
  copiarModalAberto = signal<boolean>(false);
  copiarDestinoRefeicao = signal<Refeicao | null>(null);
  copiarDataOrigem = signal<string>('');
  copiarNomeOrigem = signal<string>('');
  copiarErro = signal<string>('');
  copiarSalvando = signal<boolean>(false);

  // Modal: Confirmar Exclusão de Alimento
  confirmarExclusaoAlimento = signal<Alimento | null>(null);
  usoAlimentoExclusao = signal<number>(0);

  // Toast com Desfazer
  toastMensagem = signal<string>('');
  toastTipo = signal<'info' | 'erro'>('info');
  ultimoItemRemovido = signal<ItemRemovido | null>(null);

  // --- Computados ---
  ehHoje = computed(() => this.dataAtual() === this.dataHoje);

  totaisDia = computed<MacroResumo>(() => {
    let cal = 0, prot = 0, carb = 0, gord = 0;
    for (const ref of this.refeicoes()) {
      for (const item of ref.itens) {
        const m = this.calcularMacrosItem(item);
        cal += m.calorias;
        prot += m.proteinas;
        carb += m.carboidratos;
        gord += m.gorduras;
      }
    }
    return { calorias: cal, proteinas: prot, carboidratos: carb, gorduras: gord };
  });

  textoRestanteCalorias = computed(() => {
    const diff = this.preferencias().metaCalorias - this.totaisDia().calorias;
    if (Math.abs(Math.round(diff)) === 0) return 'Meta diária atingida';
    if (diff > 0) return `Restam ${this.formatarKcal(diff)} kcal`;
    return `${this.formatarKcal(Math.abs(diff))} kcal acima da meta`;
  });

  porcentagemCalorias = computed(() => {
    const meta = this.preferencias().metaCalorias;
    if (meta <= 0) return 0;
    return Math.round((this.totaisDia().calorias / meta) * 100);
  });

  alimentosFiltrados = computed(() => {
    const filtro = this.filtroCategoriaAlimento();
    const termo = this.buscaAlimento().trim().toLowerCase();
    return this.alimentos().filter(a => {
      const bateCat =
        filtro === 'Todos' ||
        (filtro === 'Favoritos' ? a.favorito : a.categoria === filtro);
      const bateBusca = !termo || a.nome.toLowerCase().includes(termo);
      return bateCat && bateBusca;
    });
  });

  alimentosFiltradosCalc = computed(() => {
    const termo = this.calcBusca().trim().toLowerCase();
    return [...this.alimentos()]
      .filter(a => !termo || a.nome.toLowerCase().includes(termo))
      .sort((a, b) => {
        if (a.favorito !== b.favorito) return a.favorito ? -1 : 1;
        return a.nome.localeCompare(b.nome, 'pt-BR');
      });
  });

  calcPrevisto = computed<MacroResumo>(() => {
    const alimento = this.calcAlimentoSel();
    const peso = this.parseDecimal(this.calcPesoTexto());
    if (!alimento || isNaN(peso) || peso <= 0) {
      return { calorias: 0, proteinas: 0, carboidratos: 0, gorduras: 0 };
    }
    const fator = peso / 100;
    return {
      calorias: alimento.calorias100g * fator,
      proteinas: alimento.proteinas100g * fator,
      carboidratos: alimento.carboidratos100g * fator,
      gorduras: alimento.gorduras100g * fator
    };
  });

  topoGrafico = computed(() => {
    const hist = this.historico();
    if (!hist) return 2400;
    const maxDia = Math.max(0, ...hist.dias.map(d => d.calorias));
    return Math.max(hist.metaCalorias * 1.15, maxDia * 1.1, 100);
  });

  linhaMetaPct = computed(() => {
    const hist = this.historico();
    if (!hist) return 80;
    return Math.min(96, (hist.metaCalorias / this.topoGrafico()) * 100);
  });

  diasHistoricoInvertidos = computed(() => {
    const hist = this.historico();
    if (!hist) return [];
    return [...hist.dias].reverse();
  });

  kcalDosMacrosGramas = computed(() => {
    const p = this.parseDecimalSeguro(this.metaProtTexto());
    const c = this.parseDecimalSeguro(this.metaCarbTexto());
    const g = this.parseDecimalSeguro(this.metaGordTexto());
    return p * 4 + c * 4 + g * 9;
  });

  somaPorcentagens = computed(() => {
    const p = this.parseDecimalSeguro(this.pctProtTexto());
    const c = this.parseDecimalSeguro(this.pctCarbTexto());
    const g = this.parseDecimalSeguro(this.pctGordTexto());
    return Math.round((p + c + g) * 10) / 10;
  });

  macrosCalculadosPorPct = computed(() => {
    const cal = Math.max(0, this.parseDecimalSeguro(this.metaCaloriasTexto()));
    const p = this.parseDecimalSeguro(this.pctProtTexto());
    const c = this.parseDecimalSeguro(this.pctCarbTexto());
    const g = this.parseDecimalSeguro(this.pctGordTexto());
    return {
      proteinas: (cal * (p / 100)) / 4,
      carboidratos: (cal * (c / 100)) / 4,
      gorduras: (cal * (g / 100)) / 9
    };
  });

  ngOnInit(): void {
    this.carregarPreferencias();
    this.carregarAlimentos();
    this.carregarDia();
    this.carregarHistorico();
  }

  @HostListener('document:keydown.escape')
  aoPressionarEsc(): void {
    if (this.confirmarExclusaoAlimento()) {
      this.confirmarExclusaoAlimento.set(null);
      return;
    }
    if (this.alimentoModalAberto()) {
      this.fecharModalAlimento();
      return;
    }
    if (this.calcAberto()) {
      this.fecharCalculadora();
      return;
    }
    if (this.extraModalAberto()) {
      this.extraModalAberto.set(false);
      return;
    }
    if (this.copiarModalAberto()) {
      this.copiarModalAberto.set(false);
      return;
    }
    this.menuRefeicaoAbertoId.set(null);
  }

  fecharMenus(): void {
    this.menuRefeicaoAbertoId.set(null);
    this.calcDropdownAberto.set(false);
  }

  // --- Navegação ---
  mudarAba(aba: AbaAtiva): void {
    this.abaAtiva.set(aba);
    this.menuRefeicaoAbertoId.set(null);
    if (aba === 'historico') this.carregarHistorico();
    if (aba === 'alimentos') this.carregarAlimentos();
    if (aba === 'diario') this.carregarDia();
  }

  alterarDia(delta: number): void {
    const d = this.parseDataLocal(this.dataAtual());
    d.setDate(d.getDate() + delta);
    this.dataAtual.set(this.formatarDataISO(d));
    this.carregarDia();
  }

  selecionarData(novaData: string): void {
    if (!novaData) return;
    this.dataAtual.set(novaData);
    this.carregarDia();
  }

  irParaHoje(): void {
    this.dataAtual.set(this.dataHoje);
    this.carregarDia();
  }

  irParaDiaDoHistorico(data: string): void {
    this.dataAtual.set(data);
    this.abaAtiva.set('diario');
    this.carregarDia();
  }

  abrirSeletorData(event: Event): void {
    const input = event.target as HTMLInputElement & { showPicker?: () => void };
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    }
  }

  // --- Carregamento da API ---
  carregarPreferencias(): void {
    this.diarioService.obterPreferencias().subscribe({
      next: pref => {
        this.preferencias.set(pref);
        this.metaCaloriasTexto.set(this.numeroParaInput(pref.metaCalorias));
        this.modoMacros.set(pref.modoMacros === 'porcentagem' ? 'porcentagem' : 'gramas');
        this.metaProtTexto.set(this.numeroParaInput(pref.metaProteinas));
        this.metaCarbTexto.set(this.numeroParaInput(pref.metaCarboidratos));
        this.metaGordTexto.set(this.numeroParaInput(pref.metaGorduras));

        const cal = Math.max(1, pref.metaCalorias);
        const pPct = Math.round(((pref.metaProteinas * 4) / cal) * 100);
        const cPct = Math.round(((pref.metaCarboidratos * 4) / cal) * 100);
        const gPct = Math.max(0, 100 - pPct - cPct);
        this.pctProtTexto.set(String(pPct));
        this.pctCarbTexto.set(String(cPct));
        this.pctGordTexto.set(String(gPct));

        const lista = pref.refeicoesPadrao
          .split('|')
          .map(s => s.trim())
          .filter(Boolean);
        this.refeicoesPadraoSel.set(lista);
      },
      error: () => this.mostrarToast('Não foi possível conectar à API em localhost:5077.', 'erro')
    });
  }

  carregarAlimentos(): void {
    this.diarioService.listarAlimentos().subscribe({
      next: lista => this.alimentos.set(lista),
      error: () => this.mostrarToast('Erro ao carregar alimentos.', 'erro')
    });
  }

  carregarDia(): void {
    this.diarioService.obterDia(this.dataAtual()).subscribe({
      next: lista => this.refeicoes.set(lista),
      error: () => this.mostrarToast('Erro ao carregar o diário do dia.', 'erro')
    });
  }

  carregarHistorico(): void {
    this.diarioService.obterHistorico(this.periodoHistorico(), this.dataHoje).subscribe({
      next: resp => this.historico.set(resp),
      error: () => this.mostrarToast('Erro ao carregar histórico.', 'erro')
    });
  }

  mudarPeriodoHistorico(dias: 7 | 30): void {
    this.periodoHistorico.set(dias);
    this.carregarHistorico();
  }

  // --- Cálculos e formatação ---
  calcularMacrosItem(item: ItemRefeicao): MacroResumo {
    if (!item.alimento) {
      return { calorias: 0, proteinas: 0, carboidratos: 0, gorduras: 0 };
    }
    const fator = item.pesoGramas / 100;
    return {
      calorias: item.alimento.calorias100g * fator,
      proteinas: item.alimento.proteinas100g * fator,
      carboidratos: item.alimento.carboidratos100g * fator,
      gorduras: item.alimento.gorduras100g * fator
    };
  }

  calcularTotaisRefeicao(ref: Refeicao): MacroResumo {
    let cal = 0, prot = 0, carb = 0, gord = 0;
    for (const item of ref.itens) {
      const m = this.calcularMacrosItem(item);
      cal += m.calorias;
      prot += m.proteinas;
      carb += m.carboidratos;
      gord += m.gorduras;
    }
    return { calorias: cal, proteinas: prot, carboidratos: carb, gorduras: gord };
  }

  larguraBarra(valor: number, meta: number): number {
    if (meta <= 0) return 0;
    return Math.min(100, Math.max(0, (valor / meta) * 100));
  }

  alturaBarraHistorico(calorias: number): number {
    if (calorias <= 0) return 0;
    return Math.min(100, Math.max(2, (calorias / this.topoGrafico()) * 100));
  }

  deveMostrarLabelData(index: number, total: number): boolean {
    if (total <= 10) return true;
    return index === 0 || index === total - 1 || index % 5 === 0;
  }

  formatarKcal(valor: number): string {
    return Math.round(valor).toLocaleString('pt-BR');
  }

  formatarMacro(valor: number): string {
    const r = Math.round(valor * 10) / 10;
    return r.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  }

  formatarDataExtenso(iso: string): string {
    if (!iso) return '';
    const texto = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(this.parseDataLocal(iso));
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  formatarDataCurta(iso: string): string {
    if (!iso) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: 'numeric',
      month: 'short'
    }).format(this.parseDataLocal(iso));
  }

  private formatarDataISO(d: Date): string {
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private parseDataLocal(iso: string): Date {
    const [ano, mes, dia] = iso.split('-').map(Number);
    return new Date(ano, mes - 1, dia);
  }

  private parseDecimal(texto: string): number {
    const limpo = texto.trim().replace(',', '.');
    if (limpo === '') return NaN;
    return Number(limpo);
  }

  private parseDecimalSeguro(texto: string): number {
    const n = this.parseDecimal(texto);
    return Number.isFinite(n) ? n : 0;
  }

  private numeroParaInput(n: number | null | undefined): string {
    if (n === null || n === undefined) return '';
    return String(Math.round(n * 100) / 100).replace('.', ',');
  }

  // --- Calculadora de Porções ---
  abrirCalculadoraNova(refeicaoId?: number): void {
    this.menuRefeicaoAbertoId.set(null);
    const lista = this.refeicoes();
    const padraoId =
      refeicaoId ??
      lista.find(r => r.nome === 'Lanche')?.id ??
      lista[0]?.id ??
      null;

    this.calcEditandoItemId.set(null);
    this.calcRefeicaoId.set(padraoId);
    this.calcAlimentoSel.set(null);
    this.calcBusca.set('');
    this.calcPesoTexto.set('');
    this.calcErro.set('');
    this.calcDropdownAberto.set(false);
    this.calcAberto.set(true);
  }

  abrirCalculadoraEdicao(ref: Refeicao, item: ItemRefeicao): void {
    if (!item.alimento) return;
    this.menuRefeicaoAbertoId.set(null);
    this.calcEditandoItemId.set(item.id);
    this.calcRefeicaoId.set(ref.id);
    this.calcAlimentoSel.set(item.alimento);
    this.calcBusca.set(item.alimento.nome);
    this.calcPesoTexto.set(this.numeroParaInput(item.pesoGramas));
    this.calcErro.set('');
    this.calcDropdownAberto.set(false);
    this.calcAberto.set(true);
  }

  fecharCalculadora(): void {
    this.calcAberto.set(false);
    this.calcDropdownAberto.set(false);
  }

  aoDigitarBuscaCalc(texto: string): void {
    this.calcBusca.set(texto);
    this.calcDropdownAberto.set(true);
    const sel = this.calcAlimentoSel();
    if (sel && sel.nome !== texto) {
      this.calcAlimentoSel.set(null);
    }
  }

  selecionarAlimentoCalc(alimento: Alimento): void {
    this.calcAlimentoSel.set(alimento);
    this.calcBusca.set(alimento.nome);
    this.calcDropdownAberto.set(false);
    this.calcErro.set('');
  }

  aoSelecionarRefeicaoCalc(valor: string): void {
    this.calcRefeicaoId.set(Number(valor));
  }

  ajustarPesoCalc(delta: number): void {
    const atual = this.parseDecimalSeguro(this.calcPesoTexto());
    const novo = Math.max(0, Math.round((atual + delta) * 10) / 10);
    this.calcPesoTexto.set(novo > 0 ? this.numeroParaInput(novo) : '');
  }

  usarPorcaoUsual(): void {
    const gramas = this.calcAlimentoSel()?.porcaoUsualGramas;
    if (gramas && gramas > 0) {
      this.calcPesoTexto.set(this.numeroParaInput(gramas));
    }
  }

  abrirNovoAlimentoDaCalculadora(): void {
    this.retornarParaCalculadora = true;
    this.calcDropdownAberto.set(false);
    this.abrirModalNovoAlimento(this.calcBusca().trim());
  }

  salvarItemCalc(): void {
    const alimento = this.calcAlimentoSel();
    const refeicaoId = this.calcRefeicaoId();
    const peso = this.parseDecimal(this.calcPesoTexto());
    const itemId = this.calcEditandoItemId();

    if (!alimento) {
      this.calcErro.set('Escolha um alimento da lista.');
      return;
    }
    if (!refeicaoId) {
      this.calcErro.set('Escolha uma refeição.');
      return;
    }
    if (!Number.isFinite(peso) || peso <= 0) {
      this.calcErro.set('Informe um peso válido em gramas (maior que zero).');
      return;
    }

    this.calcSalvando.set(true);
    this.calcErro.set('');

    const req = itemId
      ? this.diarioService.atualizarPesoItem(itemId, peso)
      : this.diarioService.adicionarItem(refeicaoId, alimento.id, peso);

    req.subscribe({
      next: () => {
        this.calcSalvando.set(false);
        this.fecharCalculadora();
        this.carregarDia();
        if (this.abaAtiva() === 'historico') this.carregarHistorico();
        this.mostrarToast(itemId ? 'Porção atualizada.' : `${alimento.nome} adicionado.`);
      },
      error: () => {
        this.calcSalvando.set(false);
        this.calcErro.set('Não foi possível salvar o item.');
      }
    });
  }

  removerItem(ref: Refeicao, item: ItemRefeicao): void {
    const backup: ItemRemovido = {
      refeicaoId: ref.id,
      alimentoId: item.alimentoId,
      pesoGramas: item.pesoGramas,
      nome: item.alimento?.nome ?? 'Item'
    };

    this.diarioService.excluirItem(item.id).subscribe({
      next: () => {
        this.carregarDia();
        if (this.abaAtiva() === 'historico') this.carregarHistorico();
        this.mostrarToast(`${backup.nome} removido.`, 'info', backup);
      },
      error: () => this.mostrarToast('Erro ao remover item.', 'erro')
    });
  }

  desfazerRemocao(): void {
    const backup = this.ultimoItemRemovido();
    if (!backup) return;
    this.ultimoItemRemovido.set(null);
    this.toastMensagem.set('');

    this.diarioService
      .adicionarItem(backup.refeicaoId, backup.alimentoId, backup.pesoGramas)
      .subscribe({
        next: () => {
          this.carregarDia();
          if (this.abaAtiva() === 'historico') this.carregarHistorico();
          this.mostrarToast(`${backup.nome} restaurado.`);
        },
        error: () => this.mostrarToast('Não foi possível desfazer.', 'erro')
      });
  }

  // --- Refeições Extras e Cópia ---
  alternarMenuRefeicao(id: number, event: Event): void {
    event.stopPropagation();
    this.menuRefeicaoAbertoId.set(this.menuRefeicaoAbertoId() === id ? null : id);
  }

  abrirModalExtra(): void {
    this.extraNome.set('');
    this.extraErro.set('');
    this.extraModalAberto.set(true);
  }

  salvarRefeicaoExtra(): void {
    const nome = this.extraNome().trim();
    if (!nome) {
      this.extraErro.set('Informe o nome da refeição.');
      return;
    }

    this.diarioService.criarRefeicao(this.dataAtual(), nome, true).subscribe({
      next: () => {
        this.extraModalAberto.set(false);
        this.carregarDia();
        this.mostrarToast(`Refeição "${nome}" criada.`);
      },
      error: err => {
        this.extraErro.set(
          typeof err?.error === 'string' ? err.error : 'Não foi possível criar a refeição.'
        );
      }
    });
  }

  excluirRefeicaoExtra(ref: Refeicao): void {
    this.menuRefeicaoAbertoId.set(null);
    this.diarioService.excluirRefeicao(ref.id).subscribe({
      next: () => {
        this.carregarDia();
        if (this.abaAtiva() === 'historico') this.carregarHistorico();
        this.mostrarToast(`Refeição "${ref.nome}" removida.`);
      },
      error: () => this.mostrarToast('Erro ao remover refeição.', 'erro')
    });
  }

  abrirModalCopiar(ref: Refeicao): void {
    this.menuRefeicaoAbertoId.set(null);
    const ontem = this.parseDataLocal(this.dataAtual());
    ontem.setDate(ontem.getDate() - 1);

    this.copiarDestinoRefeicao.set(ref);
    this.copiarDataOrigem.set(this.formatarDataISO(ontem));
    this.copiarNomeOrigem.set(ref.nome);
    this.copiarErro.set('');
    this.copiarModalAberto.set(true);
  }

  confirmarCopiaRefeicao(): void {
    const destino = this.copiarDestinoRefeicao();
    const dataOrigem = this.copiarDataOrigem();
    const nomeOrigem = this.copiarNomeOrigem().trim();

    if (!destino || !dataOrigem || !nomeOrigem) {
      this.copiarErro.set('Informe a data e a refeição de origem.');
      return;
    }

    this.copiarSalvando.set(true);
    this.copiarErro.set('');

    this.diarioService.copiarRefeicao(destino.id, dataOrigem, nomeOrigem).subscribe({
      next: () => {
        this.copiarSalvando.set(false);
        this.copiarModalAberto.set(false);
        this.carregarDia();
        this.mostrarToast(`Itens copiados para ${destino.nome}.`);
      },
      error: err => {
        this.copiarSalvando.set(false);
        this.copiarErro.set(
          typeof err?.error === 'string'
            ? err.error
            : 'Nenhum item encontrado nessa refeição de origem.'
        );
      }
    });
  }

  // --- Catálogo de Alimentos ---
  abrirModalNovoAlimento(nomeInicial = ''): void {
    this.editandoAlimentoId.set(null);
    this.alimentoNome.set(nomeInicial);
    this.alimentoCategoria.set('Proteínas');
    this.alimentoCal.set('');
    this.alimentoProt.set('');
    this.alimentoCarb.set('');
    this.alimentoGord.set('');
    this.alimentoFibras.set('');
    this.alimentoPorcaoNome.set('');
    this.alimentoPorcaoGramas.set('');
    this.alimentoObs.set('');
    this.alimentoFavorito.set(false);
    this.alimentoErro.set('');
    this.alimentoModalAberto.set(true);
  }

  abrirModalEditarAlimento(a: Alimento): void {
    this.retornarParaCalculadora = false;
    this.editandoAlimentoId.set(a.id);
    this.alimentoNome.set(a.nome);
    this.alimentoCategoria.set(a.categoria);
    this.alimentoCal.set(this.numeroParaInput(a.calorias100g));
    this.alimentoProt.set(this.numeroParaInput(a.proteinas100g));
    this.alimentoCarb.set(this.numeroParaInput(a.carboidratos100g));
    this.alimentoGord.set(this.numeroParaInput(a.gorduras100g));
    this.alimentoFibras.set(this.numeroParaInput(a.fibras100g));
    this.alimentoPorcaoNome.set(a.porcaoUsualNome ?? '');
    this.alimentoPorcaoGramas.set(this.numeroParaInput(a.porcaoUsualGramas));
    this.alimentoObs.set(a.observacao ?? '');
    this.alimentoFavorito.set(a.favorito);
    this.alimentoErro.set('');
    this.alimentoModalAberto.set(true);
  }

  fecharModalAlimento(): void {
    this.alimentoModalAberto.set(false);
    this.retornarParaCalculadora = false;
  }

  salvarAlimento(): void {
    const nome = this.alimentoNome().trim();
    const cal = this.parseDecimal(this.alimentoCal());
    const prot = this.parseDecimal(this.alimentoProt());
    const carb = this.parseDecimal(this.alimentoCarb());
    const gord = this.parseDecimal(this.alimentoGord());

    if (!nome) {
      this.alimentoErro.set('O nome do alimento é obrigatório.');
      return;
    }
    if (
      !Number.isFinite(cal) || cal < 0 ||
      !Number.isFinite(prot) || prot < 0 ||
      !Number.isFinite(carb) || carb < 0 ||
      !Number.isFinite(gord) || gord < 0
    ) {
      this.alimentoErro.set('Preencha calorias, proteínas, carboidratos e gorduras com números válidos (≥ 0).');
      return;
    }

    let fibras: number | null = null;
    if (this.alimentoFibras().trim() !== '') {
      const f = this.parseDecimal(this.alimentoFibras());
      if (!Number.isFinite(f) || f < 0) {
        this.alimentoErro.set('Informe um valor válido para fibras.');
        return;
      }
      fibras = f;
    }

    let porcaoGramas: number | null = null;
    if (this.alimentoPorcaoGramas().trim() !== '') {
      const p = this.parseDecimal(this.alimentoPorcaoGramas());
      if (!Number.isFinite(p) || p <= 0) {
        this.alimentoErro.set('O peso da porção usual deve ser maior que zero.');
        return;
      }
      porcaoGramas = p;
    }

    const payload: Omit<Alimento, 'id'> = {
      nome,
      categoria: this.alimentoCategoria(),
      favorito: this.alimentoFavorito(),
      calorias100g: cal,
      proteinas100g: prot,
      carboidratos100g: carb,
      gorduras100g: gord,
      fibras100g: fibras,
      porcaoUsualNome: this.alimentoPorcaoNome().trim() || null,
      porcaoUsualGramas: porcaoGramas,
      observacao: this.alimentoObs().trim() || null
    };

    const id = this.editandoAlimentoId();
    this.alimentoSalvando.set(true);
    this.alimentoErro.set('');

    const req = id
      ? this.diarioService.atualizarAlimento(id, { id, ...payload })
      : this.diarioService.criarAlimento(payload);

    req.subscribe({
      next: salvo => {
        this.alimentoSalvando.set(false);
        const voltarCalc = this.retornarParaCalculadora;
        this.retornarParaCalculadora = false;
        this.alimentoModalAberto.set(false);
        this.carregarAlimentos();
        this.carregarDia();

        if (voltarCalc && this.calcAberto()) {
          this.calcAlimentoSel.set(salvo);
          this.calcBusca.set(salvo.nome);
        }
        this.mostrarToast(id ? 'Alimento atualizado.' : `${salvo.nome} cadastrado.`);
      },
      error: err => {
        this.alimentoSalvando.set(false);
        this.alimentoErro.set(
          typeof err?.error === 'string' ? err.error : 'Não foi possível salvar o alimento.'
        );
      }
    });
  }

  alternarFavorito(a: Alimento): void {
    this.diarioService.alternarFavorito(a.id).subscribe({
      next: atualizado => {
        this.alimentos.update(lista =>
          lista.map(item => (item.id === atualizado.id ? atualizado : item))
        );
      },
      error: () => this.mostrarToast('Erro ao atualizar favorito.', 'erro')
    });
  }

  solicitarExclusaoAlimento(a: Alimento): void {
    this.diarioService.verificarUsoAlimento(a.id).subscribe({
      next: resp => {
        this.usoAlimentoExclusao.set(resp.totalRegistros);
        this.confirmarExclusaoAlimento.set(a);
      },
      error: () => {
        this.usoAlimentoExclusao.set(0);
        this.confirmarExclusaoAlimento.set(a);
      }
    });
  }

  confirmarExclusao(): void {
    const alimento = this.confirmarExclusaoAlimento();
    if (!alimento) return;

    this.diarioService.excluirAlimento(alimento.id).subscribe({
      next: () => {
        this.confirmarExclusaoAlimento.set(null);
        this.carregarAlimentos();
        this.carregarDia();
        if (this.abaAtiva() === 'historico') this.carregarHistorico();
        this.mostrarToast(`${alimento.nome} excluído.`);
      },
      error: () => this.mostrarToast('Erro ao excluir alimento.', 'erro')
    });
  }

  // --- Metas e Preferências ---
  mudarModoMacros(modo: 'gramas' | 'porcentagem'): void {
    if (this.modoMacros() === modo) return;
    const cal = Math.max(1, this.parseDecimalSeguro(this.metaCaloriasTexto()));

    if (modo === 'porcentagem') {
      const pPct = Math.round(((this.parseDecimalSeguro(this.metaProtTexto()) * 4) / cal) * 100);
      const cPct = Math.round(((this.parseDecimalSeguro(this.metaCarbTexto()) * 4) / cal) * 100);
      const gPct = Math.max(0, 100 - pPct - cPct);
      this.pctProtTexto.set(String(pPct));
      this.pctCarbTexto.set(String(cPct));
      this.pctGordTexto.set(String(gPct));
    } else {
      const calc = this.macrosCalculadosPorPct();
      this.metaProtTexto.set(String(Math.round(calc.proteinas)));
      this.metaCarbTexto.set(String(Math.round(calc.carboidratos)));
      this.metaGordTexto.set(String(Math.round(calc.gorduras)));
    }
    this.modoMacros.set(modo);
    this.erroMetas.set('');
  }

  alternarRefeicaoPadrao(nome: string): void {
    this.refeicoesPadraoSel.update(atual =>
      atual.includes(nome) ? atual.filter(r => r !== nome) : [...atual, nome]
    );
  }

  salvarPreferencias(): void {
    const cal = this.parseDecimal(this.metaCaloriasTexto());
    if (!Number.isFinite(cal) || cal <= 0) {
      this.erroMetas.set('Informe uma meta de calorias maior que zero.');
      return;
    }

    let p = 0, c = 0, g = 0;
    if (this.modoMacros() === 'porcentagem') {
      if (Math.abs(this.somaPorcentagens() - 100) > 0.1) {
        this.erroMetas.set('A soma das porcentagens deve ser igual a 100%.');
        return;
      }
      const calc = this.macrosCalculadosPorPct();
      p = Math.round(calc.proteinas * 10) / 10;
      c = Math.round(calc.carboidratos * 10) / 10;
      g = Math.round(calc.gorduras * 10) / 10;
    } else {
      p = this.parseDecimal(this.metaProtTexto());
      c = this.parseDecimal(this.metaCarbTexto());
      g = this.parseDecimal(this.metaGordTexto());
      if (!Number.isFinite(p) || p < 0 || !Number.isFinite(c) || c < 0 || !Number.isFinite(g) || g < 0) {
        this.erroMetas.set('Informe valores válidos (≥ 0) para os macronutrientes.');
        return;
      }
    }

    const ordenadas = this.refeicoesDisponiveis.filter(r =>
      this.refeicoesPadraoSel().includes(r)
    );

    const payload: PreferenciaUsuario = {
      id: 1,
      metaCalorias: cal,
      modoMacros: this.modoMacros(),
      metaProteinas: p,
      metaCarboidratos: c,
      metaGorduras: g,
      refeicoesPadrao: ordenadas.join('|')
    };

    this.salvandoMetas.set(true);
    this.erroMetas.set('');
    this.sucessoMetas.set('');

    this.diarioService.salvarPreferencias(payload).subscribe({
      next: salvo => {
        this.salvandoMetas.set(false);
        this.preferencias.set(salvo);
        this.metaProtTexto.set(this.numeroParaInput(salvo.metaProteinas));
        this.metaCarbTexto.set(this.numeroParaInput(salvo.metaCarboidratos));
        this.metaGordTexto.set(this.numeroParaInput(salvo.metaGorduras));
        this.sucessoMetas.set('Metas atualizadas com sucesso.');
        this.carregarDia();
        this.carregarHistorico();
        this.mostrarToast('Metas atualizadas com sucesso.');
      },
      error: () => {
        this.salvandoMetas.set(false);
        this.erroMetas.set('Não foi possível salvar as preferências.');
      }
    });
  }

  private mostrarToast(mensagem: string, tipo: 'info' | 'erro' = 'info', removerBackup?: ItemRemovido): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastMensagem.set(mensagem);
    this.toastTipo.set(tipo);
    this.ultimoItemRemovido.set(removerBackup ?? null);

    this.toastTimer = window.setTimeout(() => {
      this.toastMensagem.set('');
      this.ultimoItemRemovido.set(null);
      this.toastTimer = null;
    }, removerBackup ? 6000 : 3500);
  }
}
