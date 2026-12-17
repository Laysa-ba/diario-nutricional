using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Alimento> Alimentos => Set<Alimento>();
    public DbSet<Refeicao> Refeicoes => Set<Refeicao>();
    public DbSet<ItemRefeicao> ItensRefeicao => Set<ItemRefeicao>();
    public DbSet<PreferenciaUsuario> Preferencias => Set<PreferenciaUsuario>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Refeicao>()
            .HasMany(r => r.Itens)
            .WithOne(i => i.Refeicao)
            .HasForeignKey(i => i.RefeicaoId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ItemRefeicao>()
            .HasOne(i => i.Alimento)
            .WithMany()
            .HasForeignKey(i => i.AlimentoId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PreferenciaUsuario>().HasData(new PreferenciaUsuario
        {
            Id = 1,
            MetaCalorias = 2000,
            ModoMacros = "gramas",
            MetaProteinas = 120,
            MetaCarboidratos = 250,
            MetaGorduras = 60,
            RefeicoesPadrao = "Café da Manhã|Almoço|Lanche|Jantar"
        });
    }
}
