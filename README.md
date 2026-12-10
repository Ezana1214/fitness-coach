# Fitness Coach

Webapp perso pour suivre le programme salle **Phase 1** (perte de gras + force) : séances A/B, technique avec silhouettes animées, charge et disques à mettre, ressenti après chaque série, progression automatique, repos chronométrés, tapis 4×4 en pente avec fréquence cardiaque en direct, sauna, bilan, historique et mensurations.

Tout est stocké dans le navigateur du téléphone, avec une copie automatique optionnelle dans un Google Sheet.

## Installer sur le téléphone

1. Ouvre l'app dans **Chrome sur Android** : https://ezana1214.github.io/fitness-coach/
2. Menu ⋮ → **Ajouter à l'écran d'accueil**.

## Fréquence cardiaque (Garmin CIRQA)

1. Dans Garmin Connect : ton CIRQA → **Santé et bien-être → Diffuser la fréquence cardiaque** → active **Contrôle de l'appareil** (une seule fois).
2. Avant le cardio : mets le CIRQA **au biceps**, puis maintiens son bouton **3 secondes** jusqu'à ce que la LED clignote en jaune.
3. Dans l'app : **Connecter**, puis choisis le CIRQA dans la liste.
4. Après la séance, arrête la diffusion (bouton 3 s) : elle vide la batterie.

L'app marche aussi avec n'importe quelle ceinture ou capteur qui diffuse la fréquence cardiaque en Bluetooth standard.

## Copie automatique dans Google Sheet (5 minutes, une seule fois)

1. Crée un Google Sheet vide (par exemple « Fitness Coach »).
2. Menu **Extensions → Apps Script**.
3. Efface le code présent et colle le contenu de [`google-sheet/Code.gs`](google-sheet/Code.gs). Enregistre.
4. **Déployer → Nouveau déploiement** → type **Application Web**.
   - Exécuter en tant que : **Moi**
   - Qui a accès : **Tout le monde**
5. Autorise l'accès quand Google le demande, puis copie l'**URL de l'application Web** (elle finit par `/exec`).
6. Dans l'app : **Réglages → Google Sheet**, colle l'URL, puis **Envoyer un test**. Un onglet « Test » doit apparaître dans le Sheet.

Les onglets **Séries**, **Séances** et **Mensurations** se créent tout seuls. Si tu es hors-ligne, les envois attendent et partent à la prochaine connexion.

> L'URL du script permet d'ajouter des lignes à ce Sheet : ne la partage pas.

## Règles de progression

- La charge monte seulement si **toutes** les séries d'un exercice sont réussies (bonnes reps, pas de « Raté »).
- « Limite » sur une série : on garde la charge.
- Deux séances ratées de suite : −10 %.
- 3 premières séances de chaque exercice : montée plus rapide pour trouver ta vraie charge.
- Toutes les 8 semaines : semaine légère (une série en moins, charges réduites).

## Repos

Un exercice après l'autre, toutes ses séries d'affilée.

- 2 min après squat et soulevé de terre.
- 90 s pour développé incliné machine, rowing, militaire et tirage poulie haute.
- 60 s pour les fentes bulgares.
