# Assets para Video de Fondo

## Video de Fondo Requerido

Para usar el video de YouTube como fondo (https://youtu.be/lELgS1SuW5c?si=Gc0CWKsMIp1wCMtg), necesitas:

1. **Descargar el video** de YouTube (usando yt-dlp, 4K Video Downloader, etc.)
2. **Convertir a MP4/WebM** con compresión adecuada para web:
   - Resolución recomendada: 1920x1080 o 1280x720
   - Duración: 15-30 segundos en loop
   - Codec: H.264 (MP4) + VP9 (WebM) para compatibilidad
   - Bitrate: 1-2 Mbps para balance calidad/tamaño
   - Sin audio (o muted)

3. **Guardar archivos aquí** como:
   - `background-video.mp4` (principal)
   - `background-video.webm` (fallback opcional)
   - `video-poster.jpg` (imagen de carga inicial)

## Ejemplo con ffmpeg:
```bash
# Convertir a MP4 optimizado
ffmpeg -i input.mp4 -vf "scale=1280:720" -c:v libx264 -preset slow -crf 23 -an -movflags +faststart background-video.mp4

# Convertir a WebM
ffmpeg -i input.mp4 -vf "scale=1280:720" -c:v libvpx-vp9 -b:v 1M -an background-video.webm

# Generar poster (primer frame)
ffmpeg -i input.mp4 -vframes 1 -vf "scale=1280:720" video-poster.jpg
```

## Estructura final esperada:
```
public/
├── assets/
│   ├── background-video.mp4
│   ├── background-video.webm
│   └── video-poster.jpg
├── logo.png
└── favicon.ico
```

El componente Landing ya está configurado para usar `assets/background-video.mp4` con poster `assets/video-poster.jpg` y fallback WebM.