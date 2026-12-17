namespace backend.Models;

public class PreferenciaUsuario
{
    public int Id { get; set; } = 1;
    public double MetaCalorias { get; set; } = 2000;
    public string ModoMacros { get; set; } = "gramas"; // "gramas" ou "porcentagem"
    public double MetaProteinas { get; set; } = 120;
    public double MetaCarboidratos { get; set; } = 250;
    public double MetaGorduras { get; set; } = 60;
    public string RefeicoesPadrao { get; set; } = "Café da Manhã|Almoço|Lanche|Jantar";
}
