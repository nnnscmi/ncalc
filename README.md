# Ncalc — generar el APK (sin Android Studio)

Requisitos: Node.js 18+ y una cuenta gratuita en https://expo.dev

```bash
cd ncalc
npm install
npx expo install --check      # alinea versiones por si Expo ha cambiado
npm install -g eas-cli
eas login
eas build:configure           # solo la primera vez; acepta Android
eas build -p android --profile apk
```
Al terminar (10-20 min) EAS te da un enlace/QR al `.apk`. Ábrelo en el Redmi y permite "instalar apps desconocidas".

Probar sin compilar: `npx expo start` y abre con Expo Go (Android).
