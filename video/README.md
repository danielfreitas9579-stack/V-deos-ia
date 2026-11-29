# E SE... Lula e Bolsonaro governassem juntos? (sátira animada)

Vídeo vertical 1080x1920, ~49s, gerado 100% por código (canvas + Playwright + ffmpeg).

- `out/e-se-lula-bolsonaro.mp4` — vídeo final
- `out/legenda-do-post.txt` — legenda + hashtags
- `engine.js` — personagens, objetos e efeitos desenhados em canvas
- `timeline.js` — cenas, legendas e animações
- `build_audio.py` — recorta/acelera a narração (ElevenLabs), mixa efeitos, gera `timing.js` e `envelope.js` (sincronia labial)
- `render.js` — renderiza os quadros e monta o MP4

Para refazer: `npm install && python3 build_audio.py && node render.js out/video.mp4`
