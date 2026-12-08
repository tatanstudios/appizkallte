import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { BotonMarca, CampoMarca, PantallaMarca, TituloMarca } from '@/components/marca';
import { C } from '@/constants/colores';
import { normalizarServidor } from '@/lib/api';
import { useSesion } from '@/lib/sesion';

// Dirección del servidor del POS en la red del local (la misma que usa la web)
export default function Servidor() {
  const { servidor, fijarServidor } = useSesion();
  const [valor, setValor] = useState(servidor.replace(/\/api$/, ''));
  const [probando, setProbando] = useState(false);
  const [error, setError] = useState('');

  const guardar = async () => {
    const url = normalizarServidor(valor);
    if (!url) return setError('Escribe la dirección del servidor');
    setProbando(true);
    setError('');
    try {
      // Cualquier respuesta (aunque sea 405) prueba que el servidor está ahí
      await fetch(`${url}/login`, { method: 'GET', headers: { Accept: 'application/json' } });
      await fijarServidor(url);
      router.replace('/');
    } catch {
      setError('No se pudo conectar. Revisa que la tablet esté en el Wi-Fi del local y la dirección.');
    } finally {
      setProbando(false);
    }
  };

  return (
    <PantallaMarca>
      <TituloMarca titulo="Servidor del punto de venta"
        subtitulo="La dirección de la computadora donde corre el sistema, por ejemplo 192.168.1.4:8080" />
      <CampoMarca etiqueta="Dirección" value={valor} onChangeText={setValor} autoCapitalize="none" autoCorrect={false}
        keyboardType="url" placeholder="192.168.1.4:8080" onSubmitEditing={guardar} />
      {error ? <Text style={e.error}>{error}</Text> : null}
      <BotonMarca titulo="Guardar y conectar" onPress={guardar} cargando={probando} />
    </PantallaMarca>
  );
}

const e = StyleSheet.create({
  error: { color: C.peligro, fontSize: 14, textAlign: 'center' },
});
