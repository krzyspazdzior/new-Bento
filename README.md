# New Bento

Ta strona działa na GitHub Pages. Skróty są odczytywane i zapisywane w `shortcuts.json` przez GitHub Contents API, więc zmiana skrótu tworzy commit w repozytorium `krzyspazdzior/new-Bento` na gałęzi `main`.

## Konfiguracja zapisu

1. W GitHub utwórz fine-grained personal access token z dostępem tylko do repozytorium `new-Bento` i uprawnieniem `Contents: Read and write`.
2. Otwórz stronę na GitHub Pages, wybierz „Połącz z GitHub” i wklej token. Token jest przechowywany wyłącznie w localStorage tej przeglądarki; nie jest częścią repozytorium.
3. Dodanie lub usunięcie skrótu zapisuje `shortcuts.json` jako nowy commit. Na innym urządzeniu otwórz tę samą stronę i skonfiguruj własny token dla repozytorium.

Fine-grained token może wygasnąć. W razie błędu wygeneruj nowy i podłącz go ponownie. Nie wklejaj tokena do plików repozytorium ani publicznego kodu.

GitHub Pages nie uruchamia serwera Node. Pliki `server.mjs` i `package.json` są pozostałością lokalnego podglądu i nie są wymagane do publikacji strony.
