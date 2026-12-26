/* Ranking do Speed Chess.
   Sem endereço abaixo: guarda o ranking só neste navegador.
   Com o endereço do Apps Script (veja o README): um ranking único para todos os jogadores. */
const RANKING_URL = "";

const Ranking = (() => {
  const CHAVE = "speedchess-ranking-v1", CHAVE_NOME = "speedchess-nome", TOP = 10;
  const $ = (id) => document.getElementById(id);
  let lista = [], resultado = null, meuNome = "";

  const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const limpar = (n) => String(n).replace(/\s+/g, " ").trim().slice(0, 20);
  const igual = (a, b) => a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");

  /* Uma linha por jogador, com a melhor pontuação */
  function organizar(l) {
    const melhor = new Map();
    for (const e of Array.isArray(l) ? l : []) {
      if (!e || !Number.isFinite(e.score) || !limpar(e.nome ?? "")) continue;
      const k = limpar(e.nome).toLocaleLowerCase("pt-BR"), atual = melhor.get(k);
      if (!atual || e.score > atual.score) melhor.set(k, { ...e, nome: limpar(e.nome) });
    }
    return [...melhor.values()].sort((a, b) => b.score - a.score || (a.ts || 0) - (b.ts || 0));
  }

  function desenhar() {
    document.querySelectorAll("[data-rank-origem]").forEach((e) => { e.textContent = RANKING_URL ? "(todos)" : "(neste navegador)"; });
    document.querySelectorAll("[data-rank]").forEach((tb) => {
      tb.replaceChildren();
      if (!lista.length) {
        const td = tb.insertRow().insertCell(); td.colSpan = 3; td.style.textAlign = "center"; td.style.color = "#aaa"; td.textContent = "Ninguém pontuou ainda."; return;
      }
      lista.slice(0, TOP).forEach((e, i) => {
        const tr = tb.insertRow();
        if (meuNome && igual(e.nome, meuNome)) tr.className = "eu";
        for (const t of [`${i + 1}º`, e.nome, e.score]) tr.insertCell().textContent = t;
        tr.title = `${e.acertos} acertos, ${e.precisao}% de precisão`;
      });
    });
  }

  async function chamar(opcoes) {
    const r = await fetch(RANKING_URL, opcoes), d = await r.json();
    if (!d.ok) throw new Error(d.erro || "erro");
    return d.ranking;
  }

  async function carregar() {
    lista = organizar(ler(CHAVE, []));
    desenhar();
    if (!RANKING_URL) return;
    try { lista = organizar(await chamar()); desenhar(); } catch { /* fica com o ranking local */ }
  }

  function novoResultado(r) {
    resultado = r;
    $("finalPlayer").textContent = meuNome ? "Jogador: " + meuNome : "Jogador: Você";
    $("rankName").value = meuNome;
    $("rankSave").disabled = r.score <= 0;
    $("rankMsg").textContent = r.score <= 0 ? "Só entram no ranking pontuações acima de zero." : "";
  }

  async function salvar(ev) {
    ev.preventDefault();
    const nome = limpar($("rankName").value);
    if (!nome || !resultado || resultado.score <= 0) return;
    const entrada = { nome, ...resultado, ts: Date.now() };
    meuNome = nome; gravar(CHAVE_NOME, nome);
    $("finalPlayer").textContent = "Jogador: " + nome;
    $("rankSave").disabled = true;
    const locais = organizar([...ler(CHAVE, []), entrada]).slice(0, 100);
    const guardou = gravar(CHAVE, locais);
    let msg = guardou ? "" : "Este navegador não deixou guardar o ranking. ";
    if (RANKING_URL) {
      $("rankMsg").textContent = "Enviando...";
      try {
        lista = organizar(await chamar({ method: "POST", body: JSON.stringify(entrada) }));
      } catch {
        lista = locais; $("rankSave").disabled = false;
        msg += "Não consegui enviar ao ranking geral; tente salvar de novo. ";
      }
    } else lista = guardou ? locais : organizar([...lista, entrada]);
    const pos = lista.findIndex((e) => igual(e.nome, nome)), rec = lista[pos];
    if (rec) msg += rec.score > entrada.score ? `Seu recorde continua ${rec.score}. Você está em ${pos + 1}º.` : `Salvo! Você está em ${pos + 1}º.`;
    $("rankMsg").textContent = msg;
    desenhar();
  }

  meuNome = limpar(ler(CHAVE_NOME, ""));
  $("rankForm").addEventListener("submit", salvar);
  carregar();
  return { novoResultado };
})();
