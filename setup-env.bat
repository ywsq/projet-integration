@echo off
echo Configuration automatique de l'environnement pour la Phase 2
echo.

echo Creation du fichier .env.local...
(
echo # Configuration API Météo (OpenWeatherMap)
echo NEXT_PUBLIC_OPENWEATHER_API_KEY=2cd1d343bdecf2a38137d7abea5a20af
echo.
echo # Configuration API iRail
echo NEXT_PUBLIC_IRAIL_BASE_URL=https://api.irail.be
echo NEXT_PUBLIC_DEPARTURE_STATION=LLN
echo NEXT_PUBLIC_ARRIVAL_STATION=OTT
echo.
echo # Configuration de l'affichage
echo NEXT_PUBLIC_REFRESH_INTERVAL=30000
echo NEXT_PUBLIC_THEME=light
echo NEXT_PUBLIC_LANGUAGE=fr
) > .env.local

echo Fichier .env.local cree avec succes !
echo.
echo Prochaines etapes :
echo 1. Redemarrez votre serveur de developpement (Ctrl+C puis npm run dev)
echo 2. Votre API meteo devrait maintenant fonctionner
echo 3. Utilisez le composant "Test des APIs" pour verifier
echo.
pause
