namespace backend.Models;

public class Refeicao
{
    public int Id { get; set; }
    public DateOnly Data { get; set; }
    public string Nome { get; set; } = string.Empty;
    public bool EhExtra { get; set; }
    public int Ordem { get; set; }
    public List<ItemRefeicao> Itens { get; set; } = new();
}
