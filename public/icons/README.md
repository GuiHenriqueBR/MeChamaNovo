# Ícones PWA - MeChama

## ✅ Status: Ícones Gerados

Todos os ícones PWA foram gerados automaticamente a partir do `favicon.svg`.

## 📱 Ícones Disponíveis

- ✅ icon-72x72.png (Android ldpi)
- ✅ icon-96x96.png (Android mdpi)
- ✅ icon-128x128.png (Android hdpi)
- ✅ icon-144x144.png (Android xhdpi)
- ✅ icon-152x152.png (iOS)
- ✅ icon-192x192.png (Android xxhdpi - padrão)
- ✅ icon-384x384.png (Android xxxhdpi)
- ✅ icon-512x512.png (Splash screens)
- ✅ icon-512x512-maskable.png (Ícone adaptável com padding)

## 🔄 Como Regenerar

Se precisar atualizar os ícones:

```bash
# 1. Edite o arquivo fonte
# apps/web/public/favicon.svg

# 2. Execute o script
pnpm generate:icons
```

## 📝 Referências

Os ícones estão configurados em:

- `manifest.json` - Definições PWA
- `layout.tsx` - Link para manifest

## 🧪 Testar Instalação

### Android Chrome

Menu (⋮) → "Instalar aplicativo"

### iOS Safari

Compartilhar → "Adicionar à Tela de Início"

### Desktop

Ícone de instalação na barra de endereço
