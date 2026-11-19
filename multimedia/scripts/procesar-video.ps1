$entradaImagen = ".\frontend\public\imagenes\piezas\mascara-maya.jpg"
$entradaAudio = ".\multimedia\procesados\mascara-maya-audioguia.mp3"
$salida = ".\multimedia\procesados\video-mascara-maya.mp4"

ffmpeg -y `
-loop 1 -framerate 24 -i $entradaImagen `
-i $entradaAudio `
-vf "scale=640:360:force_original_aspect_ratio=decrease,pad=640:360:(ow-iw)/2:(oh-ih)/2,format=yuv420p" `
-c:v libx264 -preset ultrafast `
-c:a aac -b:a 128k `
-shortest -movflags +faststart `
$salida

if ($LASTEXITCODE -eq 0) {
    Write-Host "Video procesado correctamente."
} else {
    Write-Host "Error al procesar el video."
}