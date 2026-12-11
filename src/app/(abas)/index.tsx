// Início: o que a home do site mostra, no formato do celular. Banners com arte do admin e os 4 banners automáticos do
// dia no carrossel, departamentos, achados de hoje, os 2 banners automáticos fixos, compre por ambiente e as vitrines.

import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { BannerAutomatico } from '@/componentes/banner-automatico';
import { Cabecalho } from '@/componentes/cabecalho';
import { CardProduto } from '@/componentes/card-produto';
import { Carrossel } from '@/componentes/carrossel';
import { Carregando, Erro } from '@/componentes/estado-tela';
import { Imagem } from '@/componentes/imagem';
import { MenuDaLoja } from '@/componentes/menu-da-loja';
import { Prateleira } from '@/componentes/prateleira';
import { AnuncioCalendario } from '@/componentes/presentes';
import { StoriesAmbientes } from '@/componentes/stories-ambientes';
import { Texto } from '@/componentes/texto';
import { useDefinirRegraPagamento } from '@/estado/pagamento';
import { useDefinirPresentes } from '@/estado/presentes';
import { api, SITE_URL } from '@/lib/api';
import { rotaCategoria, rotaDepartamento, rotaInterna } from '@/lib/rotas';
import { cores, raio } from '@/lib/tema';
import type { BannerArte, Departamento } from '@/lib/tipos';
import { useDados } from '@/lib/use-dados';
import { useMaisProdutos } from '@/lib/use-mais-produtos';

const AMBIENTES = [
  { nome: 'Sala', imagem: 'sala', departamento: 'moveis', categorias: ['sofas', 'sofa', 'poltronas', 'rack'], cor: '#e9dccb' },
  { nome: 'Quarto', imagem: 'quarto', departamento: 'moveis', categorias: ['guarda-roupas', 'guarda-roupa', 'roupeiros'], cor: '#dfe6df' },
  { nome: 'Cozinha', imagem: 'cozinha', departamento: 'moveis', categorias: ['cozinhas', 'moveis-de-cozinha'], cor: '#efe1d9' },
  { nome: 'Área de serviço', imagem: 'area-de-servico', departamento: 'eletrodomesticos', categorias: ['lavadoras'], cor: '#e2e6ec' },
];

function linkAmbiente(a: (typeof AMBIENTES)[number], departamentos: Departamento[]) {
  const dep = departamentos.find((d) => d.slug === a.departamento);
  const categoria = a.categorias.find((c) => dep?.categorias.some((cat) => cat.slug === c));
  return categoria ? rotaCategoria(a.departamento, categoria) : rotaDepartamento(a.departamento);
}

function abrirLink(link: string) {
  const interna = rotaInterna(link, SITE_URL);
  if (interna) router.push(interna as never);
  else WebBrowser.openBrowserAsync(link);
}

/** Ícone de departamento: a ilustração que o site manda (ou a do slug) e, se não carregar, a padrão do site. */
function IconeDepartamento({ departamento: d }: { departamento: Departamento }) {
  const [falhou, setFalhou] = useState(false);
  const uri = falhou ? `${SITE_URL}/img/categorias/padrao.svg` : (d.ilustracao ?? `${SITE_URL}/img/categorias/${d.slug}.svg`);
  return <Imagem uri={uri} style={{ width: 44, height: 44 }} onError={() => setFalhou(true)} />;
}

function BannerComArte({ banner, largura, altura }: { banner: BannerArte; largura: number; altura: number }) {
  return (
    <Pressable onPress={() => abrirLink(banner.link)} accessibilityRole="link" accessibilityLabel={banner.alt}>
      <Imagem uri={banner.imagem} style={{ width: largura, height: altura, borderRadius: raio.xl }} contentFit="cover" />
    </Pressable>
  );
}

export default function Inicio() {
  const { width } = useWindowDimensions();
  const largura = Math.min(width, 600) - 32;
  const { dados, erro, carregando, recarregar } = useDados(() => api.inicio(), []);
  // Stories dos ambientes das lojas (7 dias); falha ou lista vazia só esconde a fila.
  const ambientes = useDados(() => api.ambientes(), []);
  const jaNaTela = dados ? [...dados.achados, ...dados.vitrines.flatMap((v) => v.produtos)].map((p) => p.codprod) : [];
  const mais = useMaisProdutos(dados?.departamentos ?? [], jaNaTela);
  const larguraCard = (largura - 12) / 2;

  // Cards, banners e checkout usam a regra de parcelas do site (Admin > Parâmetros).
  const definirRegra = useDefinirRegraPagamento();
  const pagamento = dados?.pagamento;
  useEffect(() => {
    definirRegra(pagamento);
  }, [definirRegra, pagamento]);
  // Barra de presentes, indique e ganhe e calendário de Natal (contrato 41).
  useDefinirPresentes(dados);

  // Topo vermelho: hora e bateria em branco só enquanto o início está na tela. Declarativa, para ficar por cima da
  // "dark" da raiz na pilha de StatusBar (setStatusBarStyle avulso era desfeito por ela).
  const focado = useIsFocused();

  return (
    <View style={estilos.tela}>
      {focado && <StatusBar style="light" />}
      <Cabecalho />
      {!dados && carregando ? (
        <Carregando />
      ) : !dados ? (
        <Erro mensagem={erro ?? ''} tentar={recarregar} />
      ) : (
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          // Perto do fim, chega mais uma leva de produtos sorteados.
          onScroll={({ nativeEvent: n }) => {
            if (n.contentOffset.y + n.layoutMeasurement.height > n.contentSize.height - 800) mais.carregarMais();
          }}
          scrollEventThrottle={250}
          refreshControl={
            <RefreshControl
              refreshing={carregando}
              onRefresh={() => {
                recarregar();
                ambientes.recarregar();
                // Novo sorteio no "Mais para você", que volta a carregar com a rolagem.
                mais.reiniciar();
              }}
              tintColor={cores.marca}
            />
          }>
          <MenuDaLoja departamentos={dados.departamentos} />
          <View style={{ marginTop: 16 }}>
            <Carrossel largura={largura}>
              {[
                ...dados.banners.map((b) => <BannerComArte key={b.id} banner={b} largura={largura} altura={largura * 0.9} />),
                ...dados.automaticos.carrossel.map((b) => (
                  <BannerAutomatico key={b.id} banner={b} largura={largura} formato="carrossel" />
                )),
              ]}
            </Carrossel>
          </View>

          <AnuncioCalendario />

          <StoriesAmbientes grupos={ambientes.dados?.stories ?? []} />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.departamentos}>
            {dados.departamentos.map((d) => (
              <Pressable
                key={d.slug}
                style={estilos.departamento}
                onPress={() => router.push(rotaDepartamento(d.slug) as never)}
                accessibilityRole="link"
                accessibilityLabel={d.nome}>
                <View style={estilos.iconeDepartamento}>
                  <IconeDepartamento departamento={d} />
                </View>
                <Texto variante="pequeno" numberOfLines={2} style={{ textAlign: 'center', fontSize: 12 }}>
                  {d.nome}
                </Texto>
              </Pressable>
            ))}
          </ScrollView>

          <Prateleira titulo="Achados de hoje" produtos={dados.achados} />

          {dados.faixas.map((b) => (
            <View key={b.id} style={estilos.bloco}>
              <BannerComArte banner={b} largura={largura} altura={largura / 4} />
            </View>
          ))}

          {dados.automaticos.fixos.length > 0 && (
            <View style={[estilos.bloco, { gap: 12 }]}>
              {dados.automaticos.fixos.map((b) => (
                <BannerAutomatico key={b.id} banner={b} largura={largura} formato="fixo" />
              ))}
            </View>
          )}

          <View style={estilos.bloco}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
              <Texto variante="secao">Compre por ambiente</Texto>
              {ambientes.dados?.ambientes.length ? (
                <Pressable onPress={() => router.push('/ambientes' as never)} accessibilityRole="link" hitSlop={8}>
                  <Texto variante="rotulo" cor={cores.marca}>
                    Ambientes montados
                  </Texto>
                </Pressable>
              ) : null}
            </View>
            <View style={estilos.ambientes}>
              {AMBIENTES.map((a) => (
                <Pressable
                  key={a.nome}
                  onPress={() => router.push(linkAmbiente(a, dados.departamentos) as never)}
                  style={[estilos.ambiente, { backgroundColor: a.cor, width: (largura - 12) / 2 }]}>
                  <Imagem uri={`${SITE_URL}/img/categorias/${a.imagem}.svg`} style={{ flex: 1 }} />
                  <Texto variante="subtitulo">{a.nome}</Texto>
                </Pressable>
              ))}
            </View>
          </View>

          {dados.vitrines.map((v) => (
            <Prateleira key={v.slug} titulo={v.nome} produtos={v.produtos} verTudo={`/colecao/${v.slug}?nome=${encodeURIComponent(v.nome)}`} />
          ))}

          {mais.produtos.length > 0 && (
            <View style={estilos.bloco}>
              <Texto variante="secao" style={{ marginBottom: 12 }}>
                Mais para você
              </Texto>
              <View style={estilos.grade}>
                {mais.produtos.map((p) => (
                  <CardProduto key={p.codprod} produto={p} largura={larguraCard} />
                ))}
              </View>
            </View>
          )}
          {mais.carregando ? <ActivityIndicator color={cores.marca} style={{ marginTop: 24 }} /> : null}
        </ScrollView>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { paddingBottom: 120 },
  departamentos: { paddingHorizontal: 16, gap: 12, marginTop: 24 },
  departamento: { width: 100, alignItems: 'center', gap: 6 },
  iconeDepartamento: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bloco: { paddingHorizontal: 16, marginTop: 28 },
  ambientes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  ambiente: { aspectRatio: 4 / 3, borderRadius: raio.l, padding: 12, justifyContent: 'space-between' },
});
