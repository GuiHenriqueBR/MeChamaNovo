-- Production reference data for MeChama app
-- Run after schema migrations (001, 002, 003)

-- ─── Categories ────────────────────────────────────────

INSERT INTO categories (name, icon, description, display_order) VALUES
  ('Ar-condicionado', 'Wind', 'Instalação, limpeza e manutenção', 1),
  ('Pintura', 'Paintbrush', 'Residencial e comercial', 2),
  ('Elétrica', 'Zap', 'Instalação e reparos', 3),
  ('Hidráulica', 'Droplets', 'Encanamento e vazamentos', 4),
  ('Limpeza', 'Sparkles', 'Residencial e pós-obra', 5),
  ('Montagem', 'Wrench', 'Móveis e estruturas', 6),
  ('Jardinagem', 'Leaf', 'Poda, plantio e paisagismo', 7),
  ('Reformas', 'Hammer', 'Pequenas e grandes reformas', 8)
ON CONFLICT (name) DO UPDATE SET
  icon = EXCLUDED.icon,
  description = EXCLUDED.description,
  display_order = EXCLUDED.display_order;
