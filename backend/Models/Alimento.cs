namespace backend.Models;

public class Alimento
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Categoria { get; set; } = "Outros";
    public bool Favorito { get; set; }
    public double Calorias100g { get; set; }
    public double Proteinas100g { get; set; }
    public double Carboidratos100g { get; set; }
    public double Gorduras100g { get; set; }
    public double? Fibras100g { get; set; }
    public string? PorcaoUsualNome { get; set; }
    public double? PorcaoUsualGramas { get; set; }
    public string? Observacao { get; set; }
}
