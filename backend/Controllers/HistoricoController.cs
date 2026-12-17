using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HistoricoController : ControllerBase
{
    private readonly AppDbContext _context;

    public HistoricoController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/historico?dias=7&dataFinal=2026-12-17
    [HttpGet]
    public async Task<ActionResult<HistoricoRespostaDto>> Obter(
        [FromQuery] int dias = 7,
        [FromQuery] DateOnly? dataFinal = null)
    {
        var totalDias = Math.Clamp(dias, 1, 90);
        var fim = dataFinal ?? DateOnly.FromDateTime(DateTime.Today);
        var inicio = fim.AddDays(-(totalDias - 1));

        var pref = await _context.Preferencias.FindAsync(1) ?? new PreferenciaUsuario();

        var refeicoes = await _context.Refeicoes
            .Include(r => r.Itens)
            .ThenInclude(i => i.Alimento)
            .Where(r => r.Data >= inicio && r.Data <= fim)
            .ToListAsync();

        var listaDias = new List<HistoricoDiaDto>();

        for (var d = inicio; d <= fim; d = d.AddDays(1))
        {
            var itensDia = refeicoes
                .Where(r => r.Data == d)
                .SelectMany(r => r.Itens)
                .Where(i => i.Alimento != null)
                .ToList();

            double cal = 0, prot = 0, carb = 0, gord = 0;
            foreach (var item in itensDia)
            {
                var fator = item.PesoGramas / 100.0;
                cal += item.Alimento!.Calorias100g * fator;
                prot += item.Alimento.Proteinas100g * fator;
                carb += item.Alimento.Carboidratos100g * fator;
                gord += item.Alimento.Gorduras100g * fator;
            }

            listaDias.Add(new HistoricoDiaDto(d, cal, prot, carb, gord, itensDia.Count > 0));
        }

        var diasRegistrados = listaDias.Where(d => d.TemRegistros).ToList();
        var qtd = diasRegistrados.Count;

        return Ok(new HistoricoRespostaDto(
            MetaCalorias: pref.MetaCalorias,
            Dias: listaDias,
            MediaCalorias: qtd > 0 ? diasRegistrados.Sum(d => d.Calorias) / qtd : 0,
            MediaProteinas: qtd > 0 ? diasRegistrados.Sum(d => d.Proteinas) / qtd : 0,
            MediaCarboidratos: qtd > 0 ? diasRegistrados.Sum(d => d.Carboidratos) / qtd : 0,
            MediaGorduras: qtd > 0 ? diasRegistrados.Sum(d => d.Gorduras) / qtd : 0,
            DiasComRegistro: qtd
        ));
    }
}