-- =============================================================================
-- Talentoo — conta de demonstração
-- =============================================================================
-- Aplicar depois do esquema:
--   psql "postgresql://talentoo:123@127.0.0.1:5432/talentoo" -f database/003_demo.sql
--
-- Usuário: demo   E-mail: demo@talentoo.com   Senha: talentoo123
-- (a mesma conta documentada no README)
-- =============================================================================

BEGIN;

INSERT INTO usuarios (nome, apelido, email, email_verificado, senha_hash, tipo, tipo_escolhido)
SELECT 'Pessoa Demo', 'demo', 'demo@talentoo.com', true,
       'scrypt$KG/7xqcef5co1YR52hQRbw==$/eWcSCW8DnoZE+gzj2F+LJJb0gKVekC0efrxBKST4KflidjSPIeQw/uDEXGyVjfPDg+o1RKZDa3GMH3BwG8hXQ==',
       'cliente', true
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE lower(email) = 'demo@talentoo.com');

COMMIT;
