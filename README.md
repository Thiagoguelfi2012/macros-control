# Macros Saúde — casca Android

Branch independente do site (`gh-pages`). Contém apenas o app nativo:
um WebView que abre `https://thiagoguelfi2012.github.io/macros-control/`
e expõe o Health Connect à página por uma ponte JS (`window.AndroidHealth`).

Toda a lógica de tela/dados vive no site — atualizar o app normalmente
**não** exige um APK novo. Só exigiria para suportar um tipo de dado de
saúde ainda não lido pelo nativo.

## APK

O GitHub Actions (`build-apk`) compila a cada push nesta branch e publica
o `app-debug.apk` como artefato da execução. Baixe em
**Actions → build-apk → (execução) → Artifacts → macros-saude-apk**,
instale no celular (permitir "fontes desconhecidas") e abra.

## Ponte JS (`window.AndroidHealth`)

- `ping()` → `"ok"`
- `status()` → `"available" | "update_required" | "unavailable"`
- `requestPermissions(reqId)` → resolve com JSON das permissões concedidas
- `granted(reqId)` → resolve com JSON das permissões já concedidas
- `read(reqId, tiposCsv, iniISO, fimISO)` → resolve com JSON das leituras

Resultado assíncrono via `window.__hcResolve(reqId, jsonString)`.
Tipos: `passos, batimentos, batimentos_repouso, pressao, spo2, calorias,
distancia, temperatura, sono`.
