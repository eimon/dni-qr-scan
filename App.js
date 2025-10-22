import React, { useEffect, useState, useMemo } from 'react';
import { StyleSheet, Text, View, Button, Platform, ScrollView } from 'react-native';
import { CameraView, Camera } from 'expo-camera';

function normalizeSpanish(text) {
  if (!text || typeof text !== 'string') return text;
  // Heurísticas comunes observadas en algunos escaneos PDF417 del DNI
  return text
    .replace(/NXX/g, 'Ñ')
    .replace(/UXX/g, 'Ü');
}

function parseDNI(payload) {
  const raw = (payload || '').trim();

  // Caso URL en QR (posibles variantes del nuevo DNI electrónico)
  if (/^https?:\/\//i.test(raw)) {
    return { tipo: 'url', url: raw };
  }

  // Caso texto con separador '@' (muy común en PDF417 del DNI)
  const parts = raw.split('@').filter((p) => p.length > 0);

  const normalizedParts = parts.map((p) => normalizeSpanish(p));

  const result = {
    tipo: 'texto',
    partes: normalizedParts,
  };

  // Mapeo heurístico según campos comunes reportados
  if (normalizedParts.length >= 8) {
    const [numeroTramite, apellidos, nombres, sexo, dni, ejemplar, fechaNacimiento, fechaEmision] = normalizedParts;
    result.numeroTramite = numeroTramite;
    result.apellidos = apellidos;
    result.nombres = nombres;
    result.sexo = sexo;
    result.dni = dni;
    result.ejemplar = ejemplar;
    result.fechaNacimiento = fechaNacimiento;
    result.fechaEmision = fechaEmision;
  }

  return result;
}

export default function App() {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setHasPermission(false);
      setError('El escaneo no está disponible en web');
      return;
    }
    (async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setHasPermission(status === 'granted');
      } catch (e) {
        setError('No se pudo solicitar el permiso de cámara');
      }
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }) => {
    setScanned(true);
    try {
      const parsed = parseDNI(data);
      setScanResult({ type, raw: data, parsed });
    } catch (e) {
      setError('Error al procesar el código');
    }
  };

  const instructions = useMemo(() => {
    return [
      'Apunta la cámara hacia el código QR (frente) o PDF417 (dorso).',
      'Evita reflejos y mantén el código dentro del marco.',
      'En caso de acentos/ñ, el código puede omitir o reemplazar caracteres.',
    ];
  }, []);

  if (hasPermission === null) {
    return (
      <View style={styles.center}>
        <Text>Solicitando permiso de cámara…</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.center}>
        <Text>No se concedió permiso para usar la cámara.</Text>
        <Button title="Reintentar" onPress={() => {
          if (Platform.OS !== 'web') {
            Camera.requestCameraPermissionsAsync().then(({ status }) => setHasPermission(status === 'granted'));
          }
        }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lector DNI Argentina</Text>
      <Text style={styles.subtitle}>QR/PDF417</Text>

      {!scanned ? (
        Platform.OS === 'web' ? (
          <View style={styles.scannerWrapper}>
            <View style={styles.overlay}>
              <Text style={styles.overlayText}>El escaneo no está disponible en web</Text>
            </View>
          </View>
        ) : (
          <View style={styles.scannerWrapper}>
            <CameraView
              onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ["qr", "pdf417"],
              }}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.overlay}>
              <Text style={styles.overlayText}>Escanea aquí</Text>
            </View>
          </View>
        )
      ) : (
        <ScrollView contentContainerStyle={styles.resultWrapper}>
          <Text style={styles.sectionTitle}>Resultado</Text>
          {scanResult && (
            <View style={styles.card}>
              <Text style={styles.label}>Tipo:</Text>
              <Text style={styles.value}>{scanResult.type}</Text>

              <Text style={styles.label}>Contenido bruto:</Text>
              <Text style={styles.value}>{scanResult.raw}</Text>

              <Text style={styles.label}>Interpretación:</Text>
              {scanResult.parsed?.tipo === 'url' ? (
                <Text style={styles.value}>URL: {scanResult.parsed.url}</Text>
              ) : (
                <View>
                  {scanResult.parsed?.dni && (
                    <Text style={styles.value}>DNI: {scanResult.parsed.dni}</Text>
                  )}
                  {scanResult.parsed?.apellidos && (
                    <Text style={styles.value}>Apellidos: {scanResult.parsed.apellidos}</Text>
                  )}
                  {scanResult.parsed?.nombres && (
                    <Text style={styles.value}>Nombres: {scanResult.parsed.nombres}</Text>
                  )}
                  {scanResult.parsed?.sexo && (
                    <Text style={styles.value}>Sexo: {scanResult.parsed.sexo}</Text>
                  )}
                  {scanResult.parsed?.fechaNacimiento && (
                    <Text style={styles.value}>Nacimiento: {scanResult.parsed.fechaNacimiento}</Text>
                  )}
                  {scanResult.parsed?.fechaEmision && (
                    <Text style={styles.value}>Emisión: {scanResult.parsed.fechaEmision}</Text>
                  )}
                  {scanResult.parsed?.ejemplar && (
                    <Text style={styles.value}>Ejemplar: {scanResult.parsed.ejemplar}</Text>
                  )}

                  {/* Mostrar partes para inspección o ajuste manual */}
                  {Array.isArray(scanResult.parsed?.partes) && (
                    <View style={styles.parts}>
                      <Text style={styles.label}>Partes:</Text>
                      {scanResult.parsed.partes.map((p, idx) => (
                        <Text key={idx} style={styles.mono}>
                          [{idx}] {p}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          {error && <Text style={styles.error}>{error}</Text>}

          <Button title="Volver a escanear" onPress={() => { setScanned(false); setScanResult(null); setError(null); }} />
        </ScrollView>
      )}

      <View style={styles.instructions}>
        <Text style={styles.sectionTitle}>Consejos</Text>
        {instructions.map((tip, i) => (
          <Text key={i} style={styles.tip}>• {tip}</Text>
        ))}
        {Platform.OS === 'web' && (
          <Text style={styles.tip}>En web, el acceso a cámara puede requerir permisos/HTTPS.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e0f12',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0e0f12',
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    color: '#9aa0aa',
    marginBottom: 12,
  },
  scannerWrapper: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
    borderColor: '#2b2f36',
    borderWidth: 1,
    marginBottom: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    borderColor: '#4caf50',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    color: '#c8f7c5',
    fontWeight: '600',
  },
  resultWrapper: {
    paddingBottom: 24,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#171a20',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderColor: '#2b2f36',
    borderWidth: 1,
  },
  label: {
    color: '#9aa0aa',
    fontWeight: '600',
    marginTop: 6,
  },
  value: {
    color: '#ffffff',
  },
  error: {
    color: '#ff7262',
    marginTop: 8,
  },
  instructions: {
    marginTop: 12,
  },
  tip: {
    color: '#9aa0aa',
    marginBottom: 4,
  },
  parts: {
    marginTop: 8,
    backgroundColor: '#0f1116',
    padding: 8,
    borderRadius: 8,
  },
  mono: {
    color: '#cdd2d7',
    fontFamily: Platform.select({ web: 'monospace', default: undefined }),
  },
});
