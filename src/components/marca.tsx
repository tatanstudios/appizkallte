// Estilo de marca Izkal para las pantallas sin sesión (inicio de sesión y servidor): el mismo
// de la web. Fondo crema con ondas terracota, el logo destacado arriba y una tarjeta clara.
// El fondo y los íconos son imágenes (assets/images) para no sumar librerías nativas.
import { ReactNode, useState } from 'react';
import {
  ActivityIndicator, Image, ImageSourcePropType, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet,
  Text, TextInput, TextInputProps, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Ojo } from '@/components/ui';
import { C } from '@/constants/colores';

export const ICONO_CORREO = require('../../assets/images/icono-correo.png');
export const ICONO_CLAVE = require('../../assets/images/icono-clave.png');

const TERRACOTA = '#B5402A';

export function PantallaMarca({ children }: { children: ReactNode }) {
  return (
    <View style={e.raiz}>
      <Image source={require('../../assets/images/fondo-marca.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={e.contenido} keyboardShouldPersistTaps="handled">
            <View style={e.columna}>
              <View style={e.logoCaja}>
                <Image source={require('../../assets/images/logo-izkal.jpg')} style={e.logo} resizeMode="contain"
                  accessibilityLabel="Izkal by Eduardo" />
              </View>
              <View style={e.tarjeta}>{children}</View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function TituloMarca({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <View style={{ gap: 4, marginBottom: 6 }}>
      <Text style={e.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={e.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

/** Campo con ícono a la izquierda; con `secreto` lleva el ojito para ver lo escrito. */
// El recuadro (borde, fondo, foco) es una fila: ícono | texto | ojito. El ícono y el ojito
// ocupan su propio espacio, así el texto nunca puede quedar debajo de ellos (en Android, un
// ícono encimado con padding se desalineaba al enfocar el campo).
export function CampoMarca({ etiqueta, icono, secreto, style, ...props }: TextInputProps & {
  etiqueta: string; icono?: ImageSourcePropType; secreto?: boolean;
}) {
  const [ver, setVer] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={e.etiqueta}>{etiqueta} <Text style={{ color: TERRACOTA }}>*</Text></Text>
      <View style={[e.campo, foco && e.campoFoco]}>
        {icono ? <Image source={icono} style={e.icono} /> : null}
        <TextInput
          placeholderTextColor={C.tenue}
          {...props}
          secureTextEntry={secreto ? !ver : props.secureTextEntry}
          onFocus={(ev) => { setFoco(true); props.onFocus?.(ev); }}
          onBlur={(ev) => { setFoco(false); props.onBlur?.(ev); }}
          style={[e.entrada, style]}
        />
        {secreto ? (
          <Pressable onPress={() => setVer((v) => !v)} hitSlop={8} style={e.ojo} accessibilityRole="button"
            accessibilityLabel={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            <Ojo tachado={ver} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function BotonMarca({ titulo, onPress, cargando, deshabilitado }: {
  titulo: string; onPress: () => void; cargando?: boolean; deshabilitado?: boolean;
}) {
  const inactivo = deshabilitado || cargando;
  return (
    <Pressable onPress={onPress} disabled={inactivo} accessibilityRole="button"
      style={({ pressed }) => [e.boton, { opacity: inactivo ? 0.5 : pressed ? 0.85 : 1 }]}>
      {cargando ? <ActivityIndicator color="#fff" /> : <Text style={e.botonTexto}>{titulo}</Text>}
    </Pressable>
  );
}

/** Enlace de texto en terracota (¿Olvidaste…?, cambiar de modo, servidor). */
export function EnlaceMarca({ texto, onPress, tenue }: { texto: string; onPress: () => void; tenue?: boolean }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={[e.enlace, tenue && { color: C.suave, fontWeight: '400' }]}>{texto}</Text>
    </Pressable>
  );
}

const e = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#F1DDD1' },
  contenido: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  columna: { width: '100%', maxWidth: 440, alignItems: 'center', gap: 22 },
  logoCaja: {
    width: '100%', maxWidth: 400, aspectRatio: 990 / 306, backgroundColor: '#000', borderRadius: 18, overflow: 'hidden',
    boxShadow: '0 18px 40px -12px rgba(60, 20, 10, 0.55)',
  },
  logo: { width: '100%', height: '100%' },
  tarjeta: {
    width: '100%', backgroundColor: 'rgba(252, 250, 248, 0.96)', borderRadius: 26, padding: 28, gap: 16,
    boxShadow: '0 24px 60px -20px rgba(90, 35, 20, 0.45)',
  },
  titulo: { fontSize: 28, fontWeight: '800', color: '#111827', textAlign: 'center' },
  subtitulo: { fontSize: 15, color: C.suave, textAlign: 'center' },
  etiqueta: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  campo: {
    flexDirection: 'row', alignItems: 'center', minHeight: 52, borderWidth: 1, borderColor: '#E5E7EB',
    borderRadius: 14, backgroundColor: '#fff', paddingLeft: 16,
  },
  campoFoco: { borderColor: TERRACOTA, boxShadow: '0 0 0 4px rgba(181, 64, 42, 0.15)' },
  // padding 0 y sin borde: el recuadro lo pone la fila; así Android no le suma su relleno propio
  entrada: {
    flex: 1, minHeight: 50, paddingVertical: 0, paddingLeft: 0, paddingRight: 16, borderWidth: 0,
    fontSize: 16, color: C.texto, backgroundColor: 'transparent', outlineWidth: 0,
  },
  icono: { width: 22, height: 22, marginRight: 12 },
  ojo: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  boton: {
    minHeight: 52, borderRadius: 14, backgroundColor: TERRACOTA, alignItems: 'center', justifyContent: 'center',
    marginTop: 4, boxShadow: '0 10px 24px -8px rgba(158, 53, 32, 0.7)',
  },
  botonTexto: { color: '#fff', fontSize: 17, fontWeight: '700' },
  enlace: { color: TERRACOTA, fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
