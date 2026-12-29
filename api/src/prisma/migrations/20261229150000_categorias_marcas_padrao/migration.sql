-- lista padrão de categorias e marcas (sem loja = aparece pra todas).
-- antes só existia no seed, que não roda no deploy: num banco novo os selects ficavam
-- vazios e não dava pra cadastrar aparelho. só cria o que falta
INSERT INTO "categoria" ("nm_categoria")
SELECT padrao.nome
FROM (VALUES (1, 'Smartphone'), (2, 'Tablet'), (3, 'Notebook'), (4, 'Smartwatch'), (5, 'Outro')) AS padrao(ordem, nome)
WHERE NOT EXISTS (
  SELECT 1 FROM "categoria" c WHERE c."nm_categoria" = padrao.nome AND c."cnpj_empresa" IS NULL
)
ORDER BY padrao.ordem;

INSERT INTO "marca" ("nm_marca")
SELECT padrao.nome
FROM (VALUES (1, 'Apple'), (2, 'Samsung'), (3, 'Xiaomi'), (4, 'Motorola'), (5, 'LG'), (6, 'Asus'), (7, 'Realme'), (8, 'Outra')) AS padrao(ordem, nome)
WHERE NOT EXISTS (
  SELECT 1 FROM "marca" m WHERE m."nm_marca" = padrao.nome AND m."cnpj_empresa" IS NULL
)
ORDER BY padrao.ordem;
