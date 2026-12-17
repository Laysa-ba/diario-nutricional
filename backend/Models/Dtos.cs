namespace backend.Models;

public record CriarRefeicaoDto(DateOnly Data, string Nome, bool EhExtra = true);
public record AdicionarItemDto(int RefeicaoId, int AlimentoId, double PesoGramas);
public record AtualizarPesoDto(double PesoGramas);
public record CopiarRefeicaoDto(DateOnly DataOrigem, string NomeOrigem);

public record HistoricoDiaDto(
    DateOnly Data,
    double Calorias,
    double Proteinas,
    double Carboidratos,
    double Gorduras,
    bool TemRegistros
);

public record HistoricoRespostaDto(
    double MetaCalorias,
    List<HistoricoDiaDto> Dias,
    double MediaCalorias,
    double MediaProteinas,
    double MediaCarboidratos,
    double MediaGorduras,
    int DiasComRegistro
);
