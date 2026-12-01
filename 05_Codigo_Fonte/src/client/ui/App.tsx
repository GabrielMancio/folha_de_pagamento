import { useEffect, useState, type FormEvent } from 'react';

type Tipo = 'PADRAO' | 'COMISSIONADO' | 'PRODUCAO';
type Tela = 'inicio' | 'colaboradores' | 'folha';
type Colaborador = { matricula: string; nome: string; tipo: Tipo; salarioBase: number; vendas?: number; percentualComissao?: number; quantidadeProduzida?: number; valorPorUnidade?: number; adicional?: number; salarioFinal?: number };
type Folha = { quantidade: number; totalGeral: number; totaisPorTipo: Record<Tipo, number>; itens: Colaborador[] };

const moeda = (valor = 0) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
const periodoAtual = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date());
const nomes: Record<Tipo, string> = { PADRAO: 'Salário fixo', COMISSIONADO: 'Comissão sobre vendas', PRODUCAO: 'Produção por reparo' };
const vazio = { matricula: '', nome: '', tipo: 'PADRAO' as Tipo, salarioBase: '', vendas: '', percentualComissao: '', quantidadeProduzida: '', valorPorUnidade: '' };
const navegacao: { tela: Tela; titulo: string; sigla: string }[] = [
  { tela: 'inicio', titulo: 'Visão geral', sigla: '01' },
  { tela: 'colaboradores', titulo: 'Colaboradores', sigla: '02' },
  { tela: 'folha', titulo: 'Folha de pagamento', sigla: '03' },
];

async function requisicao<T>(url: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } });
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => ({} as { erro?: string })) as { erro?: string };
    throw new Error(corpo.erro ?? 'Não foi possível concluir a operação.');
  }
  return resposta.status === 204 ? undefined as T : await resposta.json() as T;
}

function BotaoAcao({ children, onClick, secundario = false }: { children: string; onClick: () => void; secundario?: boolean }) {
  return <button type="button" className={secundario ? 'button button-secondary' : 'button button-primary'} onClick={onClick}>{children}</button>;
}

function TabelaColaboradores({ itens, onEditar, onExcluir, modoFolha = false }: { itens: Colaborador[]; onEditar?: (colaborador: Colaborador) => void; onExcluir?: (colaborador: Colaborador) => void; modoFolha?: boolean }) {
  if (!itens.length) return <div className="empty-state"><span className="empty-icon">TG</span><strong>Nenhum colaborador cadastrado</strong><p>Os registros da equipe aparecerão aqui após o primeiro cadastro.</p></div>;
  return <div className="table-scroll"><table>
    <thead><tr><th>COLABORADOR</th><th>MODELO DE REMUNERAÇÃO</th><th>BASE</th><th>ADICIONAL</th><th>VALOR FINAL</th>{!modoFolha && <th className="actions-head">AÇÕES</th>}</tr></thead>
    <tbody>{itens.map((colaborador) => <tr key={colaborador.matricula}>
      <td><span className="employee-name">{colaborador.nome}</span><span className="employee-id">{colaborador.matricula}</span></td>
      <td><span className={`category-tag category-${colaborador.tipo.toLowerCase()}`}>{nomes[colaborador.tipo]}</span></td>
      <td>{moeda(colaborador.salarioBase)}</td><td>{moeda(colaborador.adicional)}</td><td className="value-strong">{moeda(colaborador.salarioFinal)}</td>
      {!modoFolha && <td className="row-actions"><button type="button" onClick={() => onEditar?.(colaborador)}>Editar</button><button type="button" className="delete-action" onClick={() => onExcluir?.(colaborador)}>Excluir</button></td>}
    </tr>)}</tbody>
  </table></div>;
}

export default function App() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [folha, setFolha] = useState<Folha | null>(null);
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState<string | null>(null);
  const [formAberto, setFormAberto] = useState(false);
  const [tela, setTela] = useState<Tela>('inicio');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  async function atualizar() {
    try {
      const [lista, resultado] = await Promise.all([requisicao<Colaborador[]>('/api/colaboradores'), requisicao<Folha>('/api/folha')]);
      setColaboradores(lista);
      setFolha(resultado);
      setErro('');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha de conexão com a API.');
    }
  }

  useEffect(() => { void atualizar(); }, []);

  function novoColaborador() {
    setTela('colaboradores');
    setEditando(null);
    setForm(vazio);
    setFormAberto(true);
    setMensagem('');
    setErro('');
  }

  function prepararEdicao(colaborador: Colaborador) {
    setTela('colaboradores');
    setEditando(colaborador.matricula);
    setFormAberto(true);
    setMensagem('');
    setErro('');
    setForm({ matricula: colaborador.matricula, nome: colaborador.nome, tipo: colaborador.tipo, salarioBase: String(colaborador.salarioBase), vendas: colaborador.vendas === undefined ? '' : String(colaborador.vendas), percentualComissao: colaborador.percentualComissao === undefined ? '' : String(colaborador.percentualComissao), quantidadeProduzida: colaborador.quantidadeProduzida === undefined ? '' : String(colaborador.quantidadeProduzida), valorPorUnidade: colaborador.valorPorUnidade === undefined ? '' : String(colaborador.valorPorUnidade) });
  }

  function cancelarFormulario() {
    setFormAberto(false);
    setEditando(null);
    setForm(vazio);
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setErro('');
    setMensagem('');
    const dados = {
      matricula: form.matricula,
      nome: form.nome,
      tipo: form.tipo,
      salarioBase: form.salarioBase === '' ? '' : Number(form.salarioBase),
      ...(form.tipo === 'COMISSIONADO' ? { vendas: form.vendas === '' ? '' : Number(form.vendas), percentualComissao: form.percentualComissao === '' ? '' : Number(form.percentualComissao) } : {}),
      ...(form.tipo === 'PRODUCAO' ? { quantidadeProduzida: form.quantidadeProduzida === '' ? '' : Number(form.quantidadeProduzida), valorPorUnidade: form.valorPorUnidade === '' ? '' : Number(form.valorPorUnidade) } : {}),
    };
    try {
      await requisicao(editando ? `/api/colaboradores/${encodeURIComponent(editando)}` : '/api/colaboradores', { method: editando ? 'PUT' : 'POST', body: JSON.stringify(dados) });
      setMensagem(editando ? 'Cadastro atualizado.' : 'Colaborador cadastrado.');
      cancelarFormulario();
      await atualizar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar o cadastro.');
    }
  }

  async function excluir(colaborador: Colaborador) {
    if (!window.confirm(`Excluir o cadastro de ${colaborador.nome}?`)) return;
    try {
      await requisicao(`/api/colaboradores/${encodeURIComponent(colaborador.matricula)}`, { method: 'DELETE' });
      setMensagem('Cadastro excluído.');
      await atualizar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível excluir o cadastro.');
    }
  }

  const total = folha?.totalGeral ?? 0;
  const quantidade = folha?.quantidade ?? 0;
  const media = quantidade ? total / quantidade : 0;
  const tituloTela = navegacao.find((item) => item.tela === tela)?.titulo ?? 'Visão geral';

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">TG</span><div><strong>TECH DA GLÓRIA</strong><small>Gestão de pessoas</small></div></div>
      <div className="sidebar-caption">MENU PRINCIPAL</div>
      <nav className="side-nav" aria-label="Navegação principal">
        {navegacao.map((item) => <button key={item.tela} className={`nav-item ${tela === item.tela ? 'is-active' : ''}`} type="button" onClick={() => { setTela(item.tela); setErro(''); setMensagem(''); }} aria-current={tela === item.tela ? 'page' : undefined}>
          <span className="nav-number">{item.sigla}</span><span>{item.titulo}</span>
        </button>)}
      </nav>
    </aside>

    <div className="workspace">
      <header className="topbar"><div className="breadcrumb"><span>Tech da Glória</span><span className="breadcrumb-separator">/</span><strong>{tituloTela}</strong></div><div className="topbar-meta"><span className="period-label">PERÍODO</span><strong>{periodoAtual}</strong><span className="avatar" aria-label="Administrador">AD</span></div></header>
      <main className="main-content">
        {erro && <div className="alert alert-error" role="alert">{erro}</div>}
        {mensagem && <div className="alert alert-success" role="status">{mensagem}</div>}

        {tela === 'inicio' && <>
          <div className="page-heading"><div><p className="page-kicker">PAINEL DE CONTROLE</p><h1>Visão geral</h1><p>Acompanhe os valores e os registros da folha neste período.</p></div><BotaoAcao onClick={novoColaborador}>+ Novo colaborador</BotaoAcao></div>
          <section className="metric-grid" aria-label="Indicadores da folha">
            <article className="metric-card metric-primary"><span className="metric-label">TOTAL DA FOLHA</span><strong>{moeda(total)}</strong><span className="metric-caption">Soma dos salários finais</span></article>
            <article className="metric-card"><span className="metric-label">COLABORADORES ATIVOS</span><strong>{quantidade}</strong><span className="metric-caption">Registros cadastrados</span></article>
            <article className="metric-card"><span className="metric-label">MÉDIA POR COLABORADOR</span><strong>{moeda(media)}</strong><span className="metric-caption">Valor médio neste período</span></article>
          </section>
          <section className="dashboard-grid">
            <article className="panel distribution-panel"><div className="panel-title"><div><h2>Composição da folha</h2><p>Totais por modelo de remuneração</p></div></div>
              {(['PADRAO', 'COMISSIONADO', 'PRODUCAO'] as Tipo[]).map((tipo) => {
                const valor = folha?.totaisPorTipo[tipo] ?? 0;
                const proporcao = total ? Math.min(100, (valor / total) * 100) : 0;
                return <div className="distribution-row" key={tipo}><div className="distribution-info"><span className={`category-dot dot-${tipo.toLowerCase()}`} /><span>{nomes[tipo]}</span><strong>{moeda(valor)}</strong></div><div className="progress-track"><span className={`progress-fill fill-${tipo.toLowerCase()}`} style={{ width: `${proporcao}%` }} /></div></div>;
              })}
            </article>
            <article className="panel period-panel"><span className="panel-eyebrow">REFERÊNCIA</span><strong>{periodoAtual}</strong><p>Resumo calculado a partir dos colaboradores ativos e dos parâmetros registrados.</p><div className="period-total"><span>Valor consolidado</span><b>{moeda(total)}</b></div><button type="button" className="text-link" onClick={() => setTela('folha')}>Consultar folha completa <span aria-hidden="true">→</span></button></article>
          </section>
          <section className="panel table-panel"><div className="panel-title table-title"><div><h2>Equipe cadastrada</h2><p>Colaboradores e valores finais</p></div><button type="button" className="text-link" onClick={() => setTela('colaboradores')}>Ver todos <span aria-hidden="true">→</span></button></div>
            <TabelaColaboradores itens={(folha?.itens ?? []).slice(0, 5)} modoFolha />
          </section>
        </>}

        {tela === 'colaboradores' && <>
          <div className="page-heading"><div><p className="page-kicker">CADASTROS</p><h1>Colaboradores</h1><p>Dados funcionais e modelos de remuneração da equipe.</p></div><BotaoAcao onClick={novoColaborador}>+ Novo colaborador</BotaoAcao></div>
          {formAberto && <section className="panel form-panel"><div className="panel-title form-title"><div><h2>{editando ? 'Editar colaborador' : 'Novo colaborador'}</h2><p>Preencha os dados e selecione o modelo de remuneração.</p></div><button className="close-button" type="button" onClick={cancelarFormulario} aria-label="Fechar formulário">×</button></div>
            <form onSubmit={salvar}>
              <div className="form-grid"><label>Matrícula<input required value={form.matricula} disabled={Boolean(editando)} onChange={(e) => setForm({ ...form, matricula: e.target.value })} placeholder="Ex.: TG-001" /></label><label>Nome completo<input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome do colaborador" /></label>
                <label>Modelo de remuneração<select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value as Tipo })}><option value="PADRAO">Salário fixo</option><option value="COMISSIONADO">Comissão sobre vendas</option><option value="PRODUCAO">Produção por reparo concluído</option></select></label><label>Salário base (R$)<input required type="number" min="0" step="0.01" value={form.salarioBase} onChange={(e) => setForm({ ...form, salarioBase: e.target.value })} placeholder="0,00" /></label>
                {form.tipo === 'COMISSIONADO' && <><label>Vendas no período (R$)<input required type="number" min="0" step="0.01" value={form.vendas} onChange={(e) => setForm({ ...form, vendas: e.target.value })} placeholder="0,00" /></label><label>Percentual de comissão (%)<input required type="number" min="0" step="0.01" value={form.percentualComissao} onChange={(e) => setForm({ ...form, percentualComissao: e.target.value })} placeholder="Ex.: 5" /></label></>}
                {form.tipo === 'PRODUCAO' && <><label>Reparos concluídos<input required type="number" min="0" step="1" value={form.quantidadeProduzida} onChange={(e) => setForm({ ...form, quantidadeProduzida: e.target.value })} placeholder="0" /></label><label>Valor por reparo (R$)<input required type="number" min="0" step="0.01" value={form.valorPorUnidade} onChange={(e) => setForm({ ...form, valorPorUnidade: e.target.value })} placeholder="0,00" /></label></>}
              </div>
              <p className="form-note">{form.tipo === 'COMISSIONADO' ? 'O adicional é calculado sobre as vendas informadas no período.' : form.tipo === 'PRODUCAO' ? 'O adicional corresponde aos reparos concluídos multiplicados pelo valor unitário.' : 'Nesta categoria, o salário final corresponde ao salário base.'}</p>
              <div className="form-actions"><button className="button button-primary" type="submit">{editando ? 'Salvar alterações' : 'Adicionar colaborador'}</button><button className="button button-secondary" type="button" onClick={cancelarFormulario}>Cancelar</button></div>
            </form>
          </section>}
          <section className="panel table-panel"><div className="panel-title table-title"><div><h2>Lista de colaboradores</h2><p>{colaboradores.length} registro{colaboradores.length === 1 ? '' : 's'} ativo{colaboradores.length === 1 ? '' : 's'}</p></div></div>
            <TabelaColaboradores itens={folha?.itens ?? colaboradores} onEditar={prepararEdicao} onExcluir={(colaborador) => void excluir(colaborador)} />
          </section>
        </>}

        {tela === 'folha' && <>
          <div className="page-heading"><div><p className="page-kicker">RELATÓRIO</p><h1>Folha de pagamento</h1><p>Valores consolidados para {periodoAtual}.</p></div><button type="button" className="button button-secondary" onClick={() => window.print()}>Imprimir folha</button></div>
          <section className="metric-grid report-metrics"><article className="metric-card metric-primary"><span className="metric-label">TOTAL CONSOLIDADO</span><strong>{moeda(total)}</strong><span className="metric-caption">{quantidade} colaborador{quantidade === 1 ? '' : 'es'} ativo{quantidade === 1 ? '' : 's'}</span></article>{(['PADRAO', 'COMISSIONADO', 'PRODUCAO'] as Tipo[]).map((tipo) => <article className="metric-card" key={tipo}><span className="metric-label">{nomes[tipo].toUpperCase()}</span><strong>{moeda(folha?.totaisPorTipo[tipo] ?? 0)}</strong><span className="metric-caption">Subtotal por categoria</span></article>)}</section>
          <section className="panel table-panel"><div className="panel-title table-title"><div><h2>Detalhamento da folha</h2><p>Base, adicional e valor final por colaborador</p></div><span className="report-period">{periodoAtual}</span></div><TabelaColaboradores itens={folha?.itens ?? []} modoFolha /></section>
          <p className="report-footnote">Remunerações calculadas conforme os parâmetros informados nos cadastros.</p>
        </>}
      </main>
    </div>
  </div>;
}
