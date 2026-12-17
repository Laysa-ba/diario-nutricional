using System.Text.Json.Serialization;

namespace backend.Models;

public class ItemRefeicao
{
    public int Id { get; set; }
    public int RefeicaoId { get; set; }

    [JsonIgnore] // Evita loop infinito ao transformar em JSON
    public Refeicao? Refeicao { get; set; }

    public int AlimentoId { get; set; }
    public Alimento? Alimento { get; set; }

    public double PesoGramas { get; set; }
}
