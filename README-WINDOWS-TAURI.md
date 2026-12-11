# Compilation Windows (.exe / .msi) avec Tauri — Saveurs Antique

Le projet est configuré pour être compilé en application bureau Windows native avec **Tauri v2**.

## 1. Prérequis sur votre PC Windows

1. **Node.js** (version 18 ou supérieure)
2. **Rust** : installer via [https://rustup.rs](https://rustup.rs) (`rustup-init.exe`)
3. **Microsoft C++ Build Tools** (Visual Studio Build Tools avec la charge de travail *Développement Desktop en C++*)
4. **WebView2** (déjà préinstallé sur Windows 10/11 récents)

## 2. Générer l’exécutable Windows

Ouvrez un terminal dans le dossier du projet et lancez :

```bash
npm install
npm run tauri build
```

## 3. Récupérer les fichiers générés

Une fois la compilation terminée, vos installateurs Windows se trouvent dans :

- `src-tauri/target/release/bundle/nsis/Saveurs Antique_1.0.0_x64-setup.exe` (installeur `.exe`)
- `src-tauri/target/release/bundle/msi/Saveurs Antique_1.0.0_x64_en-US.msi` (installeur `.msi`)
- `src-tauri/target/release/saveurs-antique.exe` (exécutable direct)
