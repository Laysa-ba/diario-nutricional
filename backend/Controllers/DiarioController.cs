using backend.Data;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DiarioController : ControllerBase
{
    private readonly AppDbContext _context;

    public DiarioController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/diario?data=2026-12-17
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Refeicao>>> ObterDia([FromQuery] DateOnly? data)
    {
        var dia = data ?? DateOnly.FromDateTime(DateTime.Today);

        var pref = await _context.Preferencias.FindAsync(1) ?? new PreferenciaUsuario();
        var nomesPadrao = pref.RefeicoesPadrao
            .Split('|', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

        var refeicoes = await _context.Refeicoes
            .Include(r => r.Itens)
            .ThenInclude(i => i.Alimento)
            .Where(r => r.Data == dia)
            .ToListAsync();

        var criouAlguma = false;
        for (int i = 0; i < nomesPadrao.Length; i++)
        {
            var nome = nomesPadrao[i];
            if (!refeicoes.Any(r => r.Nome.Equals(nome, StringComparison.OrdinalIgnoreCase)))
            {
                var nova = new Refeicao
                {
                    Data = dia,
                    Nome = nome,
                    EhExtra = false,
                    Ordem = i
                };
                _context.Refeicoes.Add(nova);
                refeicoes.Add(nova);
                criouAlguma = true;
            }
        }

        if (criouAlguma)
            await _context.SaveChangesAsync();

        return Ok(refeicoes.OrderBy(r => r.Ordem).ThenBy(r => r.Id).ToList());
    }

    // POST: api/diario/refeicoes
    [HttpPost("refeicoes")]
    public async Task<ActionResult<Refeicao>> CriarRefeicao(CriarRefeicaoDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Nome))
            return BadRequest("Informe o nome da refeição.");

        var nomeLimpo = dto.Nome.Trim();
        var jaExiste = await _context.Refeicoes
            .AnyAsync(r => r.Data == dto.Data && r.Nome.ToLower() == nomeLimpo.ToLower());
        if (jaExiste)
            return BadRequest("Já existe uma refeição com esse nome nesta data.");

        var maxOrdem = await _context.Refeicoes
            .Where(r => r.Data == dto.Data)
            .Select(r => (int?)r.Ordem)
            .MaxAsync() ?? -1;

        var refeicao = new Refeicao
        {
            Data = dto.Data,
            Nome = nomeLimpo,
            EhExtra = dto.EhExtra,
            Ordem = maxOrdem + 1
        };

        _context.Refeicoes.Add(refeicao);
        await _context.SaveChangesAsync();

        return Ok(refeicao);
    }

    // DELETE: api/diario/refeicoes/5
    [HttpDelete("refeicoes/{id}")]
    public async Task<IActionResult> ExcluirRefeicao(int id)
    {
        var refeicao = await _context.Refeicoes.FindAsync(id);
        if (refeicao == null) return NotFound();

        _context.Refeicoes.Remove(refeicao);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // POST: api/diario/itens
    [HttpPost("itens")]
    public async Task<ActionResult<ItemRefeicao>> AdicionarItem(AdicionarItemDto dto)
    {
        if (dto.PesoGramas <= 0)
            return BadRequest("O peso da porção deve ser maior que zero.");

        var refeicaoExiste = await _context.Refeicoes.AnyAsync(r => r.Id == dto.RefeicaoId);
        if (!refeicaoExiste) return NotFound("Refeição não encontrada.");

        var alimento = await _context.Alimentos.FindAsync(dto.AlimentoId);
        if (alimento == null) return NotFound("Alimento não encontrado.");

        var item = new ItemRefeicao
        {
            RefeicaoId = dto.RefeicaoId,
            AlimentoId = dto.AlimentoId,
            PesoGramas = dto.PesoGramas
        };

        _context.ItensRefeicao.Add(item);
        await _context.SaveChangesAsync();
        item.Alimento = alimento;

        return Ok(item);
    }

    // PUT: api/diario/itens/5
    [HttpPut("itens/{id}")]
    public async Task<ActionResult<ItemRefeicao>> AtualizarPeso(int id, AtualizarPesoDto dto)
    {
        if (dto.PesoGramas <= 0)
            return BadRequest("O peso da porção deve ser maior que zero.");

        var item = await _context.ItensRefeicao
            .Include(i => i.Alimento)
            .FirstOrDefaultAsync(i => i.Id == id);
        if (item == null) return NotFound();

        item.PesoGramas = dto.PesoGramas;
        await _context.SaveChangesAsync();

        return Ok(item);
    }

    // DELETE: api/diario/itens/5
    [HttpDelete("itens/{id}")]
    public async Task<IActionResult> ExcluirItem(int id)
    {
        var item = await _context.ItensRefeicao.FindAsync(id);
        if (item == null) return NotFound();

        _context.ItensRefeicao.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // POST: api/diario/refeicoes/5/copiar-de
    [HttpPost("refeicoes/{destinoId}/copiar-de")]
    public async Task<ActionResult<Refeicao>> CopiarRefeicao(int destinoId, CopiarRefeicaoDto dto)
    {
        var destino = await _context.Refeicoes
            .Include(r => r.Itens)
            .ThenInclude(i => i.Alimento)
            .FirstOrDefaultAsync(r => r.Id == destinoId);
        if (destino == null) return NotFound("Refeição de destino não encontrada.");

        var nomeOrigem = dto.NomeOrigem.Trim().ToLower();
        var origem = await _context.Refeicoes
            .Include(r => r.Itens)
            .FirstOrDefaultAsync(r => r.Data == dto.DataOrigem && r.Nome.ToLower() == nomeOrigem);

        if (origem == null || !origem.Itens.Any())
            return NotFound("Nenhum alimento registrado nessa refeição de origem.");

        foreach (var itemOrigem in origem.Itens)
        {
            _context.ItensRefeicao.Add(new ItemRefeicao
            {
                RefeicaoId = destino.Id,
                AlimentoId = itemOrigem.AlimentoId,
                PesoGramas = itemOrigem.PesoGramas
            });
        }

        await _context.SaveChangesAsync();

        var atualizado = await _context.Refeicoes
            .Include(r => r.Itens)
            .ThenInclude(i => i.Alimento)
            .FirstAsync(r => r.Id == destinoId);

        return Ok(atualizado);
    }
}