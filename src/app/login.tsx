import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  BotonMarca, CampoMarca, EnlaceMarca, ICONO_CLAVE, ICONO_CORREO, PantallaMarca, TituloMarca,
} from '@/components/marca';
import { Teclado } from '@/components/ui';
import { C } from '@/constants/colores';
import { ApiError, mensajeError } from '@/lib/api';
import { SERVIDOR_FIJO, useSesion } from '@/lib/sesion';

export default function Login() {
  const { entrar, entrarConPin, tabletRegistrada, servidor } = useSesion();
  // En una tablet ya registrada se entra con PIN; la primera vez, con correo y contraseña
  const [pinElegido, setConPin] = useState(tabletRegistrada);
  // Si el servidor rechaza la tablet (dejó de estar registrada), se vuelve al correo
  const conPin = pinElegido && tabletRegistrada;
  const [pin, setPin] = useState('');
  const [espera, setEspera] = useState(0); // segundos que faltan tras muchos PIN incorrectos
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const enviar = async () => {
    if (!email.trim() || !password) return setError('Escribe tu correo y contraseña');
    setCargando(true);
    setError('');
    try {
      await entrar(email, password);
      router.replace('/');
    } catch (e) {
      setError(mensajeError(e, 'No se pudo iniciar sesión'));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  const enviarPin = async () => {
    if (!pin || cargando || espera > 0) return;
    setCargando(true);
    setError('');
    try {
      await entrarConPin(pin);
      router.replace('/');
    } catch (err) {
      const segundos = err instanceof ApiError ? Number(err.datos?.segundos ?? 0) : 0;
      if (segundos) setEspera(segundos);
      else setError(mensajeError(err, 'No se pudo iniciar sesión'));
      setPin('');
    } finally {
      setCargando(false);
    }
  };

  const tecla = (t: string) => {
    if (espera > 0) return;
    setPin((c) => (t === '⌫' ? c.slice(0, -1) : t && c.length < 6 ? c + t : c));
  };

  const cambiarModo = () => {
    setConPin((v) => !v);
    setPin('');
    setError('');
  };

  return (
    <PantallaMarca>
      {conPin ? (
        <>
          <TituloMarca titulo="Iniciar sesión" subtitulo="Escribe tu PIN" />
          <View style={e.puntos}>
            {Array.from({ length: Math.max(4, pin.length) }).map((_, i) => (
              <View key={i} style={[e.punto, i < pin.length && e.puntoLleno]} />
            ))}
          </View>
          <Teclado onTecla={tecla} />
          {espera > 0
            ? <Text style={e.error}>Demasiados intentos. Espera {espera} {espera === 1 ? 'segundo' : 'segundos'}.</Text>
            : error ? <Text style={e.error}>{error}</Text> : null}
          <BotonMarca titulo={espera > 0 ? `Espera ${espera} s` : 'Entrar'} onPress={enviarPin} cargando={cargando}
            deshabilitado={!pin || espera > 0} />
          <EnlaceMarca texto="Entrar con correo y contraseña" onPress={cambiarModo} />
          <Text style={e.nota}>¿Olvidaste tu PIN? Pide al administrador que lo restablezca, o entra con correo y contraseña.</Text>
        </>
      ) : (
        <>
          <TituloMarca titulo="Iniciar sesión" subtitulo="Ingresa tu correo y contraseña" />
          <CampoMarca etiqueta="Correo electrónico" icono={ICONO_CORREO} placeholder="Correo electrónico"
            value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false}
            keyboardType="email-address" textContentType="username" />
          <CampoMarca etiqueta="Contraseña" icono={ICONO_CLAVE} placeholder="Contraseña" secreto
            value={password} onChangeText={setPassword} autoCapitalize="none"
            textContentType="password" onSubmitEditing={enviar} />
          <View style={e.olvido}>
            <EnlaceMarca texto="¿Olvidaste tu contraseña?" onPress={() => router.push('/recuperar')} />
          </View>
          {error ? <Text style={e.error}>{error}</Text> : null}
          <BotonMarca titulo="Iniciar sesión" onPress={enviar} cargando={cargando} />
          {tabletRegistrada ? (
            <EnlaceMarca texto="Entrar con PIN" onPress={cambiarModo} />
          ) : (
            <Text style={e.nota}>Después de entrar aquí la primera vez, en esta tablet se podrá entrar con PIN.</Text>
          )}
        </>
      )}
      {/* Con servidor fijo de la compilación no se ofrece cambiarlo */}
      {SERVIDOR_FIJO ? null : (
        <EnlaceMarca tenue texto={`Servidor: ${servidor.replace(/^https?:\/\//, '').replace(/\/api$/, '')} · cambiar`}
          onPress={() => router.push('/servidor')} />
      )}
    </PantallaMarca>
  );
}

const e = StyleSheet.create({
  error: { color: C.peligro, fontSize: 14, textAlign: 'center' },
  nota: { fontSize: 12, color: C.suave, textAlign: 'center' },
  olvido: { alignItems: 'flex-end', marginTop: -6 },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 14, paddingVertical: 4 },
  punto: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#D9B5A8' },
  puntoLleno: { backgroundColor: '#B5402A', borderColor: '#B5402A' },
});
