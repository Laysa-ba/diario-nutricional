using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlimentosController : ControllerBase
{
    private readonly AppDbContext _context;

    public AlimentosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/alimentos?categoria=Proteínas&busca=frango&favorito=true
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Alimento>>> Listar(
        [FromQuery] string? categoria,
        [FromQuery] string? busca,
        [FromQuery] bool? favorito)
    {
        var query = _context.Alimentos.AsQueryable();

        if (favorito == true)
        {
            query = query.Where(a => a.Favorito);
        }
        else if (!string.IsNullOrWhiteSpace(categoria) && categoria != "Todos")
        {
            query = query.Where(a => a.Categoria == categoria);
        }

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var termo = busca.Trim().ToLower();
            query = query.Where(a => a.Nome.ToLower().Contains(termo));
        }

        return await query
            .OrderByDescending(a => a.Favorito)
            .ThenBy(a => a.Nome)
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Alimento>> ObterPorId(int id)
    {
        var alimento = await _context.Alimentos.FindAsync(id);
        if (alimento == null) return NotFound();
        return alimento;
    }

    // Usado para avisar se o alimento já aparece em alguma refeição antes de excluir
    [HttpGet("{id}/uso")]
    public async Task<ActionResult<object>> VerificarUso(int id)
    {
        var totalRegistros = await _context.ItensRefeicao.CountAsync(i => i.AlimentoId == id);
        return Ok(new { totalRegistros });
    }

    [HttpPost]
    public async Task<ActionResult<Alimento>> Criar(Alimento alimento)
    {
        var erro = ValidarAlimento(alimento);
        if (erro != null) return BadRequest(erro);

        alimento.Nome = alimento.Nome.Trim();
        _context.Alimentos.Add(alimento);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(ObterPorId), new { id = alimento.Id }, alimento);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<Alimento>> Atualizar(int id, Alimento dados)
    {
        var alimento = await _context.Alimentos.FindAsync(id);
        if (alimento == null) return NotFound();

        var erro = ValidarAlimento(dados);
        if (erro != null) return BadRequest(erro);

        alimento.Nome = dados.Nome.Trim();
        alimento.Categoria = dados.Categoria;
        alimento.Favorito = dados.Favorito;
        alimento.Calorias100g = dados.Calorias100g;
        alimento.Proteinas100g = dados.Proteinas100g;
        alimento.Carboidratos100g = dados.Carboidratos100g;
        alimento.Gorduras100g = dados.Gorduras100g;
        alimento.Fibras100g = dados.Fibras100g;
        alimento.PorcaoUsualNome = string.IsNullOrWhiteSpace(dados.PorcaoUsualNome) ? null : dados.PorcaoUsualNome.Trim();
        alimento.PorcaoUsualGramas = dados.PorcaoUsualGramas;
        alimento.Observacao = string.IsNullOrWhiteSpace(dados.Observacao) ? null : dados.Observacao.Trim();

        await _context.SaveChangesAsync();
        return Ok(alimento);
    }

    [HttpPatch("{id}/favorito")]
    public async Task<ActionResult<Alimento>> AlternarFavorito(int id)
    {
        var alimento = await _context.Alimentos.FindAsync(id);
        if (alimento == null) return NotFound();

        alimento.Favorito = !alimento.Favorito;
        await _context.SaveChangesAsync();
        return Ok(alimento);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var alimento = await _context.Alimentos.FindAsync(id);
        if (alimento == null) return NotFound();

        _context.Alimentos.Remove(alimento);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static string? ValidarAlimento(Alimento a)
    {
        if (string.IsNullOrWhiteSpace(a.Nome))
            return "O nome do alimento é obrigatório.";
        if (a.Calorias100g < 0 || a.Proteinas100g < 0 || a.Carboidratos100g < 0 || a.Gorduras100g < 0)
            return "Os valores nutricionais não podem ser negativos.";
        if (a.Fibras100g.HasValue && a.Fibras100g < 0)
            return "O valor de fibras não pode ser negativo.";
        if (a.PorcaoUsualGramas.HasValue && a.PorcaoUsualGramas <= 0)
            return "O peso da porção usual deve ser maior que zero.";
        return null;
    }
}