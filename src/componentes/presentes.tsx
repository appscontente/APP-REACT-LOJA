import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';

import { usePresentes } from '@/estado/presentes';
import { SITE_URL } from '@/lib/api';
import { formatarPreco } from '@/lib/formatar';
import { dataCurta, situacaoBarra } from '@/lib/presentes';
import { cores, raio } from '@/lib/tema';
import { Texto } from './texto';

/** "Faltam R$ X para ganhar R$ Y na próxima compra" (carrinho). Some com a barra desligada no site. */
export function BarraPresentes({ totalProdutos }: { totalProdutos: number }) {
  const { presentes } = usePresentes();
  if (!presentes.barra.length || totalProdutos <= 0) return null;
  const s = situacaoBarra(totalProdutos, presentes.barra);
  return (
    <View style={estilos.barra} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(s.progresso * 100) }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Ionicons name="gift" size={20} color={cores.marca} />
        <Texto variante="pequeno" style={{ flex: 1 }}>
          {s.proximo ? (
            <>
              Faltam <Texto variante="rotulo">{formatarPreco(s.proximo.falta)}</Texto> para você ganhar{' '}
              <Texto variante="rotulo">{formatarPreco(s.proximo.valor)}</Texto> na próxima compra
              {s.ganho ? ` (com este carrinho você já ganha ${formatarPreco(s.ganho.valor)})` : ''}.
            </>
          ) : (
            <>
              Oba! Você ganha <Texto variante="rotulo">{formatarPreco(s.ganho!.valor)}</Texto> para usar na próxima compra.
            </>
          )}
        </Texto>
      </View>
      <View style={estilos.trilho}>
        <View style={[estilos.cheio, { width: `${s.progresso * 100}%` }]} />
      </View>
      <Texto variante="pequeno" cor={cores.textoSuave} style={{ fontSize: 12 }}>
        O cupom é liberado {presentes.arrependimentoDias} dias depois que você recebe o pedido e vale {presentes.validadeDias} dias em
        compras a partir de {formatarPreco(presentes.minimoProximaCompra)}.
      </Texto>
    </View>
  );
}

/**
 * Indique e ganhe no produto. A conta do cliente fica no site (o app ainda não tem sessão): o convite abre a página
 * do produto no site com ?compartilhar=1, onde a pessoa entra ou se cadastra e recebe o link com o código dela.
 */
export function ConviteIndicacao({ slug }: { slug: string }) {
  const { presentes } = usePresentes();
  if (presentes.indicacaoAte <= 0) return null;
  return (
    <Pressable
      style={estilos.convite}
      accessibilityRole="link"
      onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/${slug}/p?compartilhar=1`)}>
      <Ionicons name="gift" size={22} color={cores.marca} />
      <View style={{ flex: 1 }}>
        <Texto variante="subtitulo" cor={cores.marca} style={{ fontSize: 16 }}>
          Compartilhe e ganhe até {formatarPreco(presentes.indicacaoAte)} em cupom
        </Texto>
        <Texto variante="pequeno" cor={cores.textoSuave}>
          Cadastre-se, mande o link para um amigo e ganhe um cupom quando ele comprar.
        </Texto>
      </View>
      <Ionicons name="chevron-forward" size={18} color={cores.texto} />
    </Pressable>
  );
}

/** Anúncio do calendário de Natal no início (só enquanto o site diz que está no ar). */
export function AnuncioCalendario() {
  const { calendario } = usePresentes();
  if (!calendario) return null;
  const hoje = calendario.portas.find((p) => p.estado === 'hoje');
  const proxima = calendario.portas.find((p) => p.estado === 'fechada');
  return (
    <Pressable style={[estilos.anuncio, { marginTop: 16, marginHorizontal: 16 }]} accessibilityRole="link" onPress={() => router.push('/natal' as never)}>
      <Texto style={{ fontSize: 30 }}>🎄</Texto>
      <View style={{ flex: 1 }}>
        <Texto variante="subtitulo" cor="#fff">
          {calendario.titulo}
        </Texto>
        <Texto variante="pequeno" cor="#fff">
          {hoje
            ? `Porta de hoje: ${hoje.titulo}`
            : proxima
              ? `Uma oferta por dia. A primeira porta abre em ${dataCurta(proxima.data)}.`
              : 'Uma oferta nova por dia até o Natal.'}
        </Texto>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#fff" />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  barra: { gap: 8, padding: 14, borderRadius: raio.l, backgroundColor: cores.creme },
  trilho: { height: 10, borderRadius: raio.pilula, backgroundColor: cores.superficie, overflow: 'hidden' },
  cheio: { height: '100%', borderRadius: raio.pilula, backgroundColor: cores.marca },
  convite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: raio.l,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: cores.marca,
    backgroundColor: cores.creme,
  },
  anuncio: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: raio.xl, backgroundColor: cores.marca },
});
