Write-Host "Configuration automatique de l'environnement pour la Phase 2" -ForegroundColor Green
Write-Host ""

Write-Host "Creation du fichier .env.local..." -ForegroundColor Yellow

$envContent = @"
# Configuration API Météo (OpenWeatherMap)
NEXT_PUBLIC_OPENWEATHER_API_KEY=2cd1d343bdecf2a38137d7abea5a20af

# Configuration API iRail
NEXT_PUBLIC_IRAIL_BASE_URL=https://api.irail.be
NEXT_PUBLIC_DEPARTURE_STATION=LLN
NEXT_PUBLIC_ARRIVAL_STATION=OTT

# Configuration de l'affichage
NEXT_PUBLIC_REFRESH_INTERVAL=30000
NEXT_PUBLIC_THEME=light
NEXT_PUBLIC_LANGUAGE=fr
"@

$envContent | Out-File -FilePath ".env.local" -Encoding UTF8

Write-Host "Fichier .env.local cree avec succes !" -ForegroundColor Green
Write-Host ""
Write-Host "Prochaines etapes :" -ForegroundColor Cyan
Write-Host "1. Redemarrez votre serveur de developpement (Ctrl+C puis npm run dev)" -ForegroundColor White
Write-Host "2. Votre API meteo devrait maintenant fonctionner" -ForegroundColor White
Write-Host "3. Utilisez le composant 'Test des APIs' pour verifier" -ForegroundColor White
Write-Host ""
Write-Host "Appuyez sur une touche pour continuer..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
