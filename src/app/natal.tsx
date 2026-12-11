import { Stack, router } from 'expo-router';
import { Image } from 'expo-image';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Carregando, Erro } from '@/componentes/estado-tela';
import { Texto } from '@/componentes/texto';
import { useDefinirPresentes } from '@/estado/presentes';
import { api } from '@/lib/api';
import { dataCurta, type PortaCalendario } from '@/lib/presentes';
import { cores, raio } from '@/lib/tema';
import { useDados } from '@/lib/use-dados';

// Calendário de Natal (mesma rota do site, /natal; contrato 41): a porta do dia aberta, as próximas fechadas sem
// mostrar a oferta, as passadas encerradas. Os dados vêm de /api/app/inicio, já com o estado de cada porta.

export default function Natal() {
  const { dados, erro, carregando, recarregar } = useDados(() => api.inicio(), []);
  useDefinirPresentes(dados);
  const calendario = dados?.calendario;
  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <Stack.Screen options={{ title: calendario?.titulo ?? 'Calendário de Natal' }} />
      {!dados && carregando ? (
        <Carregando />
      ) : !dados ? (
        <Erro mensagem={erro ?? ''} tentar={recarregar} />
      ) : !calendario ? (
        <View style={estilos.vazio}>
          <Texto variante="subtitulo">O calendário não está no ar agora.</Texto>
          <Texto cor={cores.textoSuave}>Volte perto do Natal para abrir uma porta por dia.</Texto>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          refreshControl={<RefreshControl refreshing={carregando} onRefresh={recarregar} tintColor={cores.marca} />}>
          <View style={estilos.topo}>
            <Texto variante="rotulo" cor="#fff">
              DE {dataCurta(calendario.portas[0].data)} A {dataCurta(calendario.portas.at(-1)!.data)}
            </Texto>
            <Texto variante="titulo" cor="#fff">
              {calendario.titulo}
            </Texto>
          </View>
          <View style={estilos.grade}>
            {calendario.portas.map((p) => (
              <Porta key={p.data} porta={p} />
            ))}
          </View>
          <Texto variante="pequeno" cor={cores.textoSuave}>
            Cada oferta vale só no dia da porta (até 23h59, horário de Belém), enquanto durar o estoque, e é a mesma para todos.
          </Texto>
        </ScrollView>
      )}
    </View>
  );
}

function Porta({ porta }: { porta: PortaCalendario }) {
  if (porta.estado === 'fechada')
    return (
      <View style={[estilos.porta, estilos.fechada]} accessibilityLabel={`Porta ${porta.numero}, abre em ${dataCurta(porta.data)}`}>
        <Texto variante="titulo" cor={cores.marca} style={{ fontSize: 36, lineHeight: 42 }}>
          {porta.numero}
        </Texto>
        <Texto variante="pequeno" cor={cores.textoSuave}>
          abre em {dataCurta(porta.data)}
        </Texto>
      </View>
    );
  const hoje = porta.estado === 'hoje';
  return (
    <Pressable
      disabled={!hoje}
      onPress={() => router.push(porta.link as never)}
      accessibilityRole={hoje ? 'link' : undefined}
      style={[estilos.porta, hoje ? estilos.hoje : estilos.encerrada]}>
      {porta.imagem ? <Image source={porta.imagem} style={estilos.foto} contentFit="cover" /> : null}
      <Texto variante="rotulo" cor={hoje ? '#fff' : cores.textoSuave} style={{ fontSize: 11 }}>
        {hoje ? `HOJE, ${dataCurta(porta.data)}` : `${dataCurta(porta.data)} · ENCERRADA`}
      </Texto>
      <Texto variante="subtitulo" cor={hoje ? '#fff' : cores.textoSuave}>
        {porta.titulo}
      </Texto>
      {porta.texto ? (
        <Texto variante="pequeno" cor={hoje ? '#fff' : cores.textoSuave}>
          {porta.texto}
        </Texto>
      ) : null}
      {hoje ? (
        <View style={estilos.verOferta}>
          <Texto variante="rotulo" cor={cores.marca}>
            Ver oferta
          </Texto>
        </View>
      ) : null}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16, gap: 16, paddingBottom: 48 },
  vazio: { padding: 24, gap: 8 },
  topo: { padding: 20, borderRadius: raio.xl, backgroundColor: cores.marca, gap: 4 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  porta: { width: '47%', minHeight: 150, borderRadius: raio.xl, padding: 14, gap: 6 },
  fechada: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: cores.marca,
    backgroundColor: cores.creme,
  },
  hoje: { width: '100%', backgroundColor: cores.marca },
  encerrada: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, opacity: 0.7 },
  foto: { width: '100%', aspectRatio: 4 / 3, borderRadius: raio.m },
  verOferta: { alignSelf: 'flex-start', marginTop: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: raio.pilula, backgroundColor: '#fff' },
});
