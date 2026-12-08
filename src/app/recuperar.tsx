import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BotonMarca, CampoMarca, EnlaceMarca, ICONO_CORREO, PantallaMarca, TituloMarca } from '@/components/marca';
import { C } from '@/constants/colores';
import { api, mensajeError } from '@/lib/api';

// ¿Olvidaste tu contraseña? Pide al servidor el correo de recuperación (el mismo que usa la web).
// El enlace del correo abre la página web para escribir la contraseña nueva.
export default function Recuperar() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState('');

  const enviar = async () => {
    const correo = email.trim();
    if (!correo) return setError('Escribe tu correo');
    setEnviando(true);
    setError('');
    try {
      const r = await api.post<{ message?: string }>('/admin/enviar/correo/password', { email: correo }, 30000);
      setEnviado(r?.message || 'Se envió el enlace de recuperación al correo.');
    } catch (e) {
      setError(mensajeError(e, 'No se pudo enviar el correo. Intenta más tarde.'));
    } finally {
      setEnviando(false);
    }
  };

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  return (
    <PantallaMarca>
      <TituloMarca titulo="¿Olvidaste tu contraseña?"
        subtitulo="Ingresa tu correo y te enviaremos un enlace para restablecerla." />
      {enviado ? (
        <View style={e.exito}>
          <Text style={e.exitoTitulo}>Revisa tu correo</Text>
          <Text style={e.exitoTexto}>{enviado} Abre el enlace y escribe tu contraseña nueva; después vuelve aquí para entrar.</Text>
        </View>
      ) : (
        <>
          <CampoMarca etiqueta="Correo electrónico" icono={ICONO_CORREO} placeholder="correo@ejemplo.com"
            value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" textContentType="emailAddress" onSubmitEditing={enviar} />
          {error ? <Text style={e.error}>{error}</Text> : null}
          <BotonMarca titulo="Enviar enlace" onPress={enviar} cargando={enviando} />
        </>
      )}
      <EnlaceMarca texto="← Volver a iniciar sesión" onPress={volver} />
    </PantallaMarca>
  );
}

const e = StyleSheet.create({
  error: { color: C.peligro, fontSize: 14, textAlign: 'center' },
  exito: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1, borderRadius: 14, padding: 16, gap: 4 },
  exitoTitulo: { fontSize: 16, fontWeight: '700', color: '#065F46' },
  exitoTexto: { fontSize: 14, color: '#047857' },
});
