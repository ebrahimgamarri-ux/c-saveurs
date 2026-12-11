# Saveurs Antique — Application Windows Simple

Votre projet dispose maintenant de **deux façons simples** de fonctionner comme une vraie application Windows (sans installer Rust ni les outils C++ de Microsoft).

---

## Option 1 : Installation directe en 1 clic depuis Edge ou Chrome (La plus simple)

L'application est configurée en **Application Web Progressive (PWA) hors ligne**.

1. Ouvrez l'application dans **Microsoft Edge** ou **Google Chrome** sur Windows.
2. Cliquez sur le bouton **« Installer sur Windows »** en bas de page (ou sur l'icône d'installation dans la barre d'adresse du navigateur).
3. Confirmez : **Saveurs Antique** obtient son icône sur le Bureau et dans le Menu Démarrer, s'ouvre dans sa propre fenêtre dédiée et fonctionne **même sans connexion Internet**. Vos formules enregistrées dans *Mon Carnet* restent conservées localement.

---

## Option 2 : Générer un fichier `.exe` Windows classique (Sans Rust ni C++)

Si vous souhaitez un installateur `.exe` ou une version portable à partager sur clé USB, seul **Node.js** est nécessaire :

1. Téléchargez le projet sur votre PC Windows et ouvrez un terminal dans le dossier du projet.
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Lancez la génération de l'exécutable Windows :
   ```bash
   npm run electron:win
   ```

Les fichiers générés apparaîtront dans le dossier `release-windows/` :
- Un installateur Windows classique (`Saveurs Antique Setup 1.0.0.exe`)
- Un exécutable portable sans installation (`Saveurs Antique 1.0.0.exe`)

Pour simplement tester la fenêtre Windows en local avant de générer le `.exe` :
```bash
npm run electron
```
