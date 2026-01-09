# Aztec Flush Farmer 🧑‍🌾

Un bot Dockerisé simple et efficace pour automatiser l'appel à `flushEntryQueue()` sur le contrat Aztec Flush Rewarder.
Ce bot surveille le contrat et exécute la maintenance du validateur set pour récupérer des récompenses en tokens AZTEC.

## Fonctionnalités

- 🔄 **Surveillance continue** : Vérifie périodiquement si le "flush" est nécessaire.
- 🛡️ **Simulation de transaction** : Simule l'appel avant de l'envoyer pour éviter de dépenser du gaz inutilement si la queue est vide ou si la transaction échouerait.
- 💰 **Auto-Claim** : Option pour réclamer automatiquement les récompenses accumulées une fois un certain seuil atteint.
- 🐳 **Docker Ready** : Prêt à être déployé sur n'importe quel VPS avec Docker Compose.

## Prérequis

- Docker & Docker Compose
- Un wallet Ethereum (clé privée) avec de l'ETH sur Mainnet pour payer le gaz.
- Une URL RPC Ethereum (Infura, Alchemy, Ankr, etc.).

## Installation Rapide

1. **Cloner le repo** (ou télécharger les fichiers) :
   ```bash
   git clone https://github.com/VOTRE_USERNAME/aztec-flush-farmer.git
   cd aztec-flush-farmer
   ```

2. **Configurer l'environnement** :
   Copiez le fichier d'exemple et remplissez vos informations.
   ```bash
   cp .env.example .env
   nano .env
   ```
   
   Remplissez les variables :
   - `RPC_URL`: Votre endpoint RPC (ex: https://eth-mainnet.g.alchemy.com/v2/...).
   - `PRIVATE_KEY`: Votre clé privée (commençant par 0x...).
   - `FLUSH_INTERVAL_SEC`: Intervalle de vérification en secondes (défaut: 300).
   - `AUTO_CLAIM`: `true` ou `false`.

3. **Lancer le bot** :
   ```bash
   docker-compose up -d --build
   ```

4. **Voir les logs** :
   ```bash
   docker-compose logs -f
   ```

## Configuration Avancée (.env)

| Variable | Description | Défaut |
|----------|-------------|---------|
| `RPC_URL` | URL de votre fournisseur RPC Ethereum | (Requis) |
| `PRIVATE_KEY` | Clé privée du wallet effectuant les transactions | (Requis) |
| `FLUSH_INTERVAL_SEC` | Temps d'attente entre deux vérifications (secondes) | `300` |
| `AUTO_CLAIM` | Activer la réclamation automatique des gains | `false` |
| `CLAIM_THRESHOLD` | Seuil de tokens (en wei) pour déclencher le claim | `1000` |

## Architecture

Le bot est écrit en **TypeScript** et utilise **viem** pour interagir avec la blockchain Ethereum.
Il est conçu pour être léger et robuste.

- **src/index.ts** : Logique principale du bot.
- **Dockerfile** : Configuration de l'image conteneur.

## Sécurité

- ⚠️ **Clé Privée** : Votre clé privée est stockée dans le fichier `.env`. Assurez-vous de ne jamais commiter ce fichier et de garder votre serveur sécurisé.
- Le fichier `.env` est ajouté au `.gitignore` par défaut.

## License

MIT
