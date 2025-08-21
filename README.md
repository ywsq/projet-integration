# Plateforme d'affichage météo et transports - Louvain-la-Neuve

Une plateforme moderne d'affichage en salle qui affiche la météo de Louvain-la-Neuve et les horaires de train vers Ottignies en temps réel.

## Fonctionnalités

- **Météo en temps réel** : Affichage de la température, conditions météorologiques, humidité et vent
- **Horaires de train** : Prochains départs de Louvain-la-Neuve vers Ottignies via l'API iRail
- **Mise à jour automatique** : Rafraîchissement des données toutes les 30 secondes
- **Interface moderne** : Design optimisé pour l'affichage en salle avec Tailwind CSS
- **Responsive** : Adapté à tous les types d'écrans
- **Thème adaptatif** : Support des modes clair et sombre

## Technologies utilisées

- **Frontend** : Next.js 14 + React 18 + TypeScript
- **Styling** : Tailwind CSS + Framer Motion
- **Base de données** : Supabase (PostgreSQL)
- **APIs externes** : OpenWeatherMap + iRail (SNCB)
- **Déploiement** : Vercel (recommandé)

## Prérequis

- Node.js 18+ 
- npm ou yarn
- Compte Supabase
- Clé API OpenWeatherMap
- Accès à l'API iRail

## Installation

1. **Cloner le projet**
   ```bash
   git clone <votre-repo>
   cd projet-integration
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**
   ```bash
   cp env.example .env.local
   ```
   
   Remplir `.env.local` avec vos clés API :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_supabase
   NEXT_PUBLIC_OPENWEATHER_API_KEY=votre_cle_openweather
   ```

4. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```

5. **Ouvrir dans le navigateur**
   ```
   http://localhost:3000
   ```

## Structure du projet

```
src/
├── app/                    # Pages Next.js App Router
├── components/            # Composants React
│   ├── layout/           # Composants de mise en page
│   ├── weather/          # Widgets météo
│   ├── transport/        # Widgets transport
│   └── common/           # Composants communs
├── lib/                  # Configuration et utilitaires
├── types/                # Types TypeScript
└── utils/                # Fonctions utilitaires
```

## Utilisation

1. **Affichage en salle** : L'application est optimisée pour être affichée sur un écran fixe
2. **Rafraîchissement automatique** : Les données se mettent à jour automatiquement
3. **Mode plein écran** : Utilisez F11 pour un affichage plein écran optimal
4. **Personnalisation** : Modifiez les couleurs et thèmes dans `tailwind.config.ts`

## Déploiement

### Vercel (recommandé)
1. Connectez votre repo GitHub à Vercel
2. Configurez les variables d'environnement
3. Déployez automatiquement

## Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## Support et résolution des problèmes

### Diagnostic automatique
L'application inclut des composants de diagnostic intégrés :
- **SystemStatus** : Monitoring en temps réel des APIs
- **APITest** : Tests individuels des APIs avec résultats détaillés

### Erreurs courantes
1. **"Clé API OpenWeatherMap manquante"** → Configurez votre clé API
2. **"HTTP error! status: 404"** → Corrigé automatiquement
3. **Composants en chargement infini** → Vérifiez le statut des APIs

## Roadmap

### Phase 1 : Configuration de base (TERMINÉE)
- [x] Configuration Next.js 14 + TypeScript
- [x] Structure du projet et composants de base
- [x] Configuration Tailwind CSS et Framer Motion
- [x] Layout responsive et thème adaptatif

### Phase 2 : Intégration des APIs externes (TERMINÉE)
- [x] API Météo OpenWeatherMap intégrée
- [x] API iRail (SNCB) pour les horaires de train
- [x] Composants météo et transport fonctionnels
- [x] Mise à jour automatique des données
- [x] Gestion des erreurs et états de chargement

### Phase 3 : Fonctionnalités avancées (EN COURS)
- [ ] Notifications push pour les retards de train
- [ ] Intégration d'autres moyens de transport
- [ ] Historique des données météo et transport
- [ ] Mode hors ligne avec cache local
- [ ] API REST pour l'intégration avec d'autres systèmes
- [ ] Dashboard administrateur pour la configuration

---

**Développé avec ❤️ pour la communauté de Louvain-la-Neuve**