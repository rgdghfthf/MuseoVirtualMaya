$entrada = ".\multimedia\audio\mascara-maya-original.wav"
$salida = ".\multimedia\procesados\mascara-maya-audioguia.mp3"

ffmpeg -y -i $entrada `
-af "loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.5,areverse,afade=t=in:st=0:d=0.5,areverse" `
-c:a libmp3lame -b:a 128k $salida

if ($LASTEXITCODE -eq 0) {
    Write-Host "Audioguia procesada correctamente."
} else {
    Write-Host "Error al procesar la audioguia."
}
