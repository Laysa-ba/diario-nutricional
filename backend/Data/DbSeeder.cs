using backend.Models;

namespace backend.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        // Só popula quando o catálogo estiver vazio, evitando recriar itens que você apagar depois
        if (db.Alimentos.Any())
            return;

        var alimentos = new List<Alimento>
        {
            // Proteínas
            new()
            {
                Nome = "Peito de frango grelhado",
                Categoria = "Proteínas",
                Favorito = true,
                Calorias100g = 165,
                Proteinas100g = 31.0,
                Carboidratos100g = 0,
                Gorduras100g = 3.6,
                Fibras100g = 0,
                PorcaoUsualNome = "1 filé médio",
                PorcaoUsualGramas = 120,
                Observacao = "Sem pele, grelhado sem óleo"
            },
            new()
            {
                Nome = "Ovo de galinha cozido",
                Categoria = "Proteínas",
                Favorito = true,
                Calorias100g = 146,
                Proteinas100g = 13.3,
                Carboidratos100g = 0.6,
                Gorduras100g = 9.5,
                Fibras100g = 0,
                PorcaoUsualNome = "1 unidade média",
                PorcaoUsualGramas = 50,
                Observacao = "Cozido em água"
            },
            new()
            {
                Nome = "Ovo de galinha mexido",
                Categoria = "Proteínas",
                Favorito = false,
                Calorias100g = 166,
                Proteinas100g = 11.4,
                Carboidratos100g = 1.2,
                Gorduras100g = 12.8,
                Fibras100g = 0,
                PorcaoUsualNome = "2 ovos médios",
                PorcaoUsualGramas = 100,
                Observacao = "Preparado com pouca gordura"
            },
            new()
            {
                Nome = "Carne moída refogada (patinho)",
                Categoria = "Proteínas",
                Favorito = false,
                Calorias100g = 219,
                Proteinas100g = 35.9,
                Carboidratos100g = 0,
                Gorduras100g = 7.3,
                Fibras100g = 0,
                PorcaoUsualNome = "1 concha pequena",
                PorcaoUsualGramas = 100,
                Observacao = "Refogada sem excesso de óleo"
            },
            new()
            {
                Nome = "Atum sólido em água",
                Categoria = "Proteínas",
                Favorito = false,
                Calorias100g = 116,
                Proteinas100g = 25.5,
                Carboidratos100g = 0,
                Gorduras100g = 1.0,
                Fibras100g = 0,
                PorcaoUsualNome = "1 lata drenada",
                PorcaoUsualGramas = 120,
                Observacao = "Escorrido"
            },
            new()
            {
                Nome = "Tilápia grelhada",
                Categoria = "Proteínas",
                Favorito = false,
                Calorias100g = 128,
                Proteinas100g = 26.2,
                Carboidratos100g = 0,
                Gorduras100g = 2.7,
                Fibras100g = 0,
                PorcaoUsualNome = "1 filé médio",
                PorcaoUsualGramas = 120,
                Observacao = "Filé grelhado"
            },

            // Carboidratos
            new()
            {
                Nome = "Arroz branco cozido",
                Categoria = "Carboidratos",
                Favorito = true,
                Calorias100g = 128,
                Proteinas100g = 2.5,
                Carboidratos100g = 28.1,
                Gorduras100g = 0.2,
                Fibras100g = 1.6,
                PorcaoUsualNome = "1 colher de servir",
                PorcaoUsualGramas = 45,
                Observacao = "Cozido simples"
            },
            new()
            {
                Nome = "Arroz integral cozido",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 124,
                Proteinas100g = 2.6,
                Carboidratos100g = 25.8,
                Gorduras100g = 1.0,
                Fibras100g = 2.7,
                PorcaoUsualNome = "1 colher de servir",
                PorcaoUsualGramas = 45,
                Observacao = "Cozido simples"
            },
            new()
            {
                Nome = "Feijão carioca cozido",
                Categoria = "Carboidratos",
                Favorito = true,
                Calorias100g = 76,
                Proteinas100g = 4.8,
                Carboidratos100g = 13.6,
                Gorduras100g = 0.5,
                Fibras100g = 8.5,
                PorcaoUsualNome = "1 concha média",
                PorcaoUsualGramas = 100,
                Observacao = "Com caldo, cozido"
            },
            new()
            {
                Nome = "Aveia em flocos",
                Categoria = "Carboidratos",
                Favorito = true,
                Calorias100g = 394,
                Proteinas100g = 13.9,
                Carboidratos100g = 66.6,
                Gorduras100g = 8.5,
                Fibras100g = 9.1,
                PorcaoUsualNome = "2 colheres de sopa",
                PorcaoUsualGramas = 30,
                Observacao = "Crua"
            },
            new()
            {
                Nome = "Pão francês",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 300,
                Proteinas100g = 8.0,
                Carboidratos100g = 58.6,
                Gorduras100g = 3.1,
                Fibras100g = 2.3,
                PorcaoUsualNome = "1 unidade",
                PorcaoUsualGramas = 50,
                Observacao = "Pão de sal tradicional"
            },
            new()
            {
                Nome = "Pão de forma integral",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 253,
                Proteinas100g = 9.4,
                Carboidratos100g = 49.9,
                Gorduras100g = 3.7,
                Fibras100g = 6.9,
                PorcaoUsualNome = "1 fatia",
                PorcaoUsualGramas = 25,
                Observacao = "Integral tradicional"
            },
            new()
            {
                Nome = "Macarrão cozido",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 102,
                Proteinas100g = 3.4,
                Carboidratos100g = 20.1,
                Gorduras100g = 0.9,
                Fibras100g = 1.5,
                PorcaoUsualNome = "1 pegador",
                PorcaoUsualGramas = 110,
                Observacao = "Sem molho, cozido em água"
            },
            new()
            {
                Nome = "Batata-doce cozida",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 77,
                Proteinas100g = 0.6,
                Carboidratos100g = 18.4,
                Gorduras100g = 0.1,
                Fibras100g = 2.2,
                PorcaoUsualNome = "1 pedaço médio",
                PorcaoUsualGramas = 100,
                Observacao = "Cozida em água"
            },
            new()
            {
                Nome = "Tapioca (goma hidratada)",
                Categoria = "Carboidratos",
                Favorito = false,
                Calorias100g = 240,
                Proteinas100g = 0,
                Carboidratos100g = 60.0,
                Gorduras100g = 0,
                Fibras100g = 0.3,
                PorcaoUsualNome = "1 disco médio",
                PorcaoUsualGramas = 70,
                Observacao = "Somente a goma, sem recheio"
            },

            // Frutas e Vegetais
            new()
            {
                Nome = "Banana-prata",
                Categoria = "Frutas e Vegetais",
                Favorito = true,
                Calorias100g = 98,
                Proteinas100g = 1.3,
                Carboidratos100g = 26.0,
                Gorduras100g = 0.1,
                Fibras100g = 2.0,
                PorcaoUsualNome = "1 unidade média",
                PorcaoUsualGramas = 80,
                Observacao = "Sem casca"
            },
            new()
            {
                Nome = "Laranja pera",
                Categoria = "Frutas e Vegetais",
                Favorito = true,
                Calorias100g = 37,
                Proteinas100g = 1.0,
                Carboidratos100g = 8.9,
                Gorduras100g = 0.1,
                Fibras100g = 0.8,
                PorcaoUsualNome = "1 unidade média",
                PorcaoUsualGramas = 140,
                Observacao = "Sem casca"
            },
            new()
            {
                Nome = "Maçã fuji",
                Categoria = "Frutas e Vegetais",
                Favorito = false,
                Calorias100g = 56,
                Proteinas100g = 0.3,
                Carboidratos100g = 15.2,
                Gorduras100g = 0,
                Fibras100g = 1.3,
                PorcaoUsualNome = "1 unidade média",
                PorcaoUsualGramas = 130,
                Observacao = "Com casca"
            },
            new()
            {
                Nome = "Mamão papaia",
                Categoria = "Frutas e Vegetais",
                Favorito = false,
                Calorias100g = 40,
                Proteinas100g = 0.5,
                Carboidratos100g = 10.4,
                Gorduras100g = 0.1,
                Fibras100g = 1.0,
                PorcaoUsualNome = "1 fatia média",
                PorcaoUsualGramas = 100,
                Observacao = "Sem casca e sementes"
            },
            new()
            {
                Nome = "Tomate-cereja",
                Categoria = "Frutas e Vegetais",
                Favorito = true,
                Calorias100g = 18,
                Proteinas100g = 0.9,
                Carboidratos100g = 3.9,
                Gorduras100g = 0.2,
                Fibras100g = 1.2,
                PorcaoUsualNome = "5 unidades",
                PorcaoUsualGramas = 60,
                Observacao = "Cru"
            },
            new()
            {
                Nome = "Alface crespa",
                Categoria = "Frutas e Vegetais",
                Favorito = false,
                Calorias100g = 11,
                Proteinas100g = 1.3,
                Carboidratos100g = 1.7,
                Gorduras100g = 0.2,
                Fibras100g = 1.8,
                PorcaoUsualNome = "3 folhas médias",
                PorcaoUsualGramas = 30,
                Observacao = "Crua"
            },
            new()
            {
                Nome = "Brócolis cozido",
                Categoria = "Frutas e Vegetais",
                Favorito = false,
                Calorias100g = 25,
                Proteinas100g = 2.1,
                Carboidratos100g = 4.4,
                Gorduras100g = 0.5,
                Fibras100g = 3.4,
                PorcaoUsualNome = "3 floretes",
                PorcaoUsualGramas = 60,
                Observacao = "Cozido no vapor ou água"
            },
            new()
            {
                Nome = "Cenoura crua ralada",
                Categoria = "Frutas e Vegetais",
                Favorito = false,
                Calorias100g = 34,
                Proteinas100g = 1.3,
                Carboidratos100g = 7.7,
                Gorduras100g = 0.2,
                Fibras100g = 3.2,
                PorcaoUsualNome = "2 colheres de sopa",
                PorcaoUsualGramas = 30,
                Observacao = "Crua"
            },

            // Laticínios
            new()
            {
                Nome = "Iogurte natural integral",
                Categoria = "Laticínios",
                Favorito = true,
                Calorias100g = 63,
                Proteinas100g = 3.5,
                Carboidratos100g = 4.7,
                Gorduras100g = 3.3,
                Fibras100g = 0,
                PorcaoUsualNome = "1 pote",
                PorcaoUsualGramas = 170,
                Observacao = "Sem açúcar"
            },
            new()
            {
                Nome = "Leite integral",
                Categoria = "Laticínios",
                Favorito = false,
                Calorias100g = 61,
                Proteinas100g = 3.2,
                Carboidratos100g = 4.7,
                Gorduras100g = 3.2,
                Fibras100g = 0,
                PorcaoUsualNome = "1 copo",
                PorcaoUsualGramas = 200,
                Observacao = "Referência por 100 ml"
            },
            new()
            {
                Nome = "Leite desnatado",
                Categoria = "Laticínios",
                Favorito = false,
                Calorias100g = 34,
                Proteinas100g = 3.3,
                Carboidratos100g = 4.9,
                Gorduras100g = 0.1,
                Fibras100g = 0,
                PorcaoUsualNome = "1 copo",
                PorcaoUsualGramas = 200,
                Observacao = "Referência por 100 ml"
            },
            new()
            {
                Nome = "Queijo mussarela",
                Categoria = "Laticínios",
                Favorito = false,
                Calorias100g = 330,
                Proteinas100g = 22.6,
                Carboidratos100g = 3.0,
                Gorduras100g = 25.2,
                Fibras100g = 0,
                PorcaoUsualNome = "1 fatia",
                PorcaoUsualGramas = 20,
                Observacao = "Fatiado"
            },
            new()
            {
                Nome = "Requeijão cremoso",
                Categoria = "Laticínios",
                Favorito = false,
                Calorias100g = 257,
                Proteinas100g = 9.6,
                Carboidratos100g = 2.4,
                Gorduras100g = 23.4,
                Fibras100g = 0,
                PorcaoUsualNome = "1 colher de sopa",
                PorcaoUsualGramas = 30,
                Observacao = "Tradicional"
            },

            // Lanches e Bebidas
            new()
            {
                Nome = "Café coado sem açúcar",
                Categoria = "Lanches e Bebidas",
                Favorito = false,
                Calorias100g = 2,
                Proteinas100g = 0.1,
                Carboidratos100g = 0.3,
                Gorduras100g = 0,
                Fibras100g = 0,
                PorcaoUsualNome = "1 xícara pequena",
                PorcaoUsualGramas = 100,
                Observacao = "Sem açúcar e sem leite"
            },
            new()
            {
                Nome = "Pasta de amendoim integral",
                Categoria = "Lanches e Bebidas",
                Favorito = false,
                Calorias100g = 588,
                Proteinas100g = 25.0,
                Carboidratos100g = 20.0,
                Gorduras100g = 50.0,
                Fibras100g = 6.0,
                PorcaoUsualNome = "1 colher de sopa",
                PorcaoUsualGramas = 15,
                Observacao = "Sem açúcar adicionado"
            },
            new()
            {
                Nome = "Bolo simples caseiro",
                Categoria = "Lanches e Bebidas",
                Favorito = false,
                Calorias100g = 320,
                Proteinas100g = 5.5,
                Carboidratos100g = 51.0,
                Gorduras100g = 10.5,
                Fibras100g = 1.0,
                PorcaoUsualNome = "1 fatia média",
                PorcaoUsualGramas = 60,
                Observacao = "Referência genérica — ajuste conforme a receita"
            },

            // Outros
            new()
            {
                Nome = "Azeite de oliva extravirgem",
                Categoria = "Outros",
                Favorito = false,
                Calorias100g = 884,
                Proteinas100g = 0,
                Carboidratos100g = 0,
                Gorduras100g = 100.0,
                Fibras100g = 0,
                PorcaoUsualNome = "1 colher de sopa",
                PorcaoUsualGramas = 13,
                Observacao = "Registre apenas o que foi para o prato"
            },
            new()
            {
                Nome = "Manteiga com sal",
                Categoria = "Outros",
                Favorito = false,
                Calorias100g = 726,
                Proteinas100g = 0.4,
                Carboidratos100g = 0.1,
                Gorduras100g = 82.4,
                Fibras100g = 0,
                PorcaoUsualNome = "1 ponta de faca",
                PorcaoUsualGramas = 10,
                Observacao = "Tradicional"
            },
            new()
            {
                Nome = "Mel",
                Categoria = "Outros",
                Favorito = false,
                Calorias100g = 309,
                Proteinas100g = 0,
                Carboidratos100g = 84.0,
                Gorduras100g = 0,
                Fibras100g = 0,
                PorcaoUsualNome = "1 colher de sopa",
                PorcaoUsualGramas = 20,
                Observacao = "Puro"
            }
        };

        db.Alimentos.AddRange(alimentos);
        db.SaveChanges();
    }
}
