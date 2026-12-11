// Presentes e calendário que o site manda em /api/app/inicio (contrato 41). O início guarda; carrinho, produto e a
// tela /natal leem. Enquanto o site não respondeu, tudo desligado.

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from '@/lib/api';
import { type CalendarioApp, PRESENTES_DESLIGADOS, type Presentes } from '@/lib/presentes';

type Contexto = {
  presentes: Presentes;
  calendario: CalendarioApp | null;
  definir: (presentes?: Presentes, calendario?: CalendarioApp | null) => void;
};

const ContextoPresentes = createContext<Contexto | null>(null);

export function ProvedorPresentes({ children }: { children: ReactNode }) {
  const [presentes, setPresentes] = useState<Presentes>(PRESENTES_DESLIGADOS);
  const [calendario, setCalendario] = useState<CalendarioApp | null>(null);
  const [recebido, setRecebido] = useState(false);
  const definir = useCallback<Contexto['definir']>((novos, cal) => {
    setRecebido(true);
    // Site antigo, sem os campos: fica desligado.
    if (novos && Array.isArray(novos.barra)) setPresentes(novos);
    setCalendario(cal && Array.isArray(cal.portas) ? cal : null);
  }, []);
  // Aberto direto no carrinho ou num produto (link do site, notificação), o início não carregou: busca sozinho.
  useEffect(() => {
    if (recebido) return;
    const espera = setTimeout(() => {
      api.inicio().then(
        (i) => definir(i.presentes, i.calendario),
        () => undefined,
      );
    }, 2500);
    return () => clearTimeout(espera);
  }, [recebido, definir]);
  const valor = useMemo<Contexto>(() => ({ presentes, calendario, definir }), [presentes, calendario, definir]);
  return <ContextoPresentes.Provider value={valor}>{children}</ContextoPresentes.Provider>;
}

export function usePresentes() {
  const c = useContext(ContextoPresentes);
  if (!c) throw new Error('usePresentes fora do ProvedorPresentes');
  return c;
}

/** Guarda os presentes e o calendário de uma resposta de /api/app/inicio. */
export function useDefinirPresentes(inicio?: { presentes?: Presentes; calendario?: CalendarioApp | null }) {
  const { definir } = usePresentes();
  const presentes = inicio?.presentes;
  const calendario = inicio?.calendario;
  useEffect(() => {
    if (presentes || calendario !== undefined) definir(presentes, calendario);
  }, [definir, presentes, calendario]);
}
