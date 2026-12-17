using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PreferenciasController : ControllerBase
{
    private readonly AppDbContext _context;

    public PreferenciasController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<PreferenciaUsuario>> Obter()
    {
        var pref = await _context.Preferencias.FindAsync(1);
        if (pref == null)
        {
            pref = new PreferenciaUsuario { Id = 1 };
            _context.Preferencias.Add(pref);
            await _context.SaveChangesAsync();
        }
        return Ok(pref);
    }

    [HttpPut]
    public async Task<ActionResult<PreferenciaUsuario>> Atualizar(PreferenciaUsuario dados)
    {
        if (dados.MetaCalorias <= 0)
            return BadRequest("A meta de calorias deve ser maior que zero.");
        if (dados.MetaProteinas < 0 || dados.MetaCarboidratos < 0 || dados.MetaGorduras < 0)
            return BadRequest("As metas de macronutrientes não podem ser negativas.");

        var pref = await _context.Preferencias.FindAsync(1);
        if (pref == null)
        {
            pref = new PreferenciaUsuario { Id = 1 };
            _context.Preferencias.Add(pref);
        }

        pref.MetaCalorias = dados.MetaCalorias;
        pref.ModoMacros = dados.ModoMacros == "porcentagem" ? "porcentagem" : "gramas";
        pref.MetaProteinas = dados.MetaProteinas;
        pref.MetaCarboidratos = dados.MetaCarboidratos;
        pref.MetaGorduras = dados.MetaGorduras;
        pref.RefeicoesPadrao = dados.RefeicoesPadrao ?? "Café da Manhã|Almoço|Lanche|Jantar";

        await _context.SaveChangesAsync();
        return Ok(pref);
    }
}