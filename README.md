# 📱 DNI QR Scanner

Aplicación móvil para escanear códigos QR y PDF417 del DNI argentino, desarrollada con React Native y Expo.

## ✨ Características

- 📷 Escanea códigos QR (frente del DNI)
- 📄 Escanea códigos PDF417 (dorso del DNI)
- 🔍 Parsea automáticamente los datos del DNI
- 🌙 Interfaz oscura moderna
- 📱 Compatible con Android e iOS

## 🚀 Instalación

### Prerrequisitos

- Node.js (versión 16 o superior)
- npm o yarn
- Expo Go app en tu dispositivo móvil

### Pasos de instalación

1. **Clona el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd dni-qr-scanner
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo**
   ```bash
   npx expo start
   ```

4. **Ejecuta en tu dispositivo**
   - Instala **Expo Go** desde Google Play Store o App Store
   - Escanea el código QR que aparece en la terminal con Expo Go
   - ¡La aplicación se cargará automáticamente!

## 📱 Uso

1. Abre la aplicación en tu dispositivo
2. Permite el acceso a la cámara cuando se solicite
3. Apunta la cámara hacia el código QR o PDF417 del DNI
4. Los datos se mostrarán automáticamente en pantalla

## 🛠️ Desarrollo

### Comandos disponibles

```bash
# Iniciar servidor de desarrollo
npm start

# Ejecutar en Android (requiere emulador o dispositivo)
npm run android

# Ejecutar en iOS (requiere macOS y Xcode)
npm run ios

# Ejecutar en web
npm run web

# Limpiar caché
npx expo start --clear
```

### Estructura del proyecto

```
dni-qr-scanner/
├── App.js              # Componente principal
├── app.json            # Configuración de Expo
├── package.json        # Dependencias
├── assets/             # Recursos (iconos, imágenes)
└── README.md          # Este archivo
```

## 📦 Dependencias principales

- **expo**: Framework de desarrollo
- **expo-camera**: Acceso a la cámara y escaneo de códigos
- **react-native**: Framework base

## 🔧 Solución de problemas

### Error "native module not found"
Si encuentras este error en Expo Go, es porque el módulo no está incluido en la versión estándar. Soluciones:

1. **Usar Development Build** (recomendado):
   ```bash
   npx expo prebuild --platform android
   npx expo run:android
   ```

2. **Usar EAS Build**:
   ```bash
   npm install -g @expo/cli
   npx eas build --platform android --profile development
   ```

### Limpiar caché
Si experimentas problemas, limpia el caché:
```bash
npx expo start --clear
```

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para sugerir cambios.