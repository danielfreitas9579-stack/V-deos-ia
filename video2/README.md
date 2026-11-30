# E SE... Lula e Bolsonaro ganhassem um país cada um? (sátira animada)

Vídeo vertical 1080x1920, ~47s, gerado 100% por código (canvas + Playwright + ffmpeg).

- `out/e-se-paises-lula-bolsonaro.mp4` — vídeo final
- `out/legenda-do-post.txt` — legenda + hashtags
- `props2.js` — objetos novos (mapa, coroa, cofres, moto, ponte, barraca...)
- `engine.js` — personagens, objetos e efeitos desenhados em canvas
- `timeline.js` — cenas, legendas e animações
- `build_audio.py` — recorta/acelera a narração (ElevenLabs), mixa efeitos, gera `timing.js` e `envelope.js` (sincronia labial)
- `render.js` — renderiza os quadros e monta o MP4

Para refazer: `npm install && python3 build_audio.py && node render.js out/video.mp4`
