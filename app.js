const ENDPOINT_EQUIPAMENTOS = "/equipamentos";


const BANCO_EQUIPAMENTOS = [
  { id: 1, nome: "Notebook Dell Inspiron 15", tipo: "notebook", status: "disponivel" },

  { id: 2, nome: "Notebook Lenovo IdeaPad 3", tipo: "notebook", status: "emprestado" },
  { id: 3, nome: "Projetor Epson S41+", tipo: "projetor", status: "disponivel" },
  { id: 4, nome: "Projetor BenQ MX550", tipo: "projetor", status: "manutencao" },
  
  { id: 5, nome: "Câmera Canon EOS Rebel T7", tipo: "camera", status: "disponivel" },
  { id: 6, nome: "Câmera Sony Alpha ZV-E10", tipo: "camera", status: "emprestado" },
  { id: 7, nome: "Mesa Digitalizadora Wacom Intuos", tipo: "periferico", status: "disponivel" },
  { id: 8, nome: "Tripé Profissional Manfrotto", tipo: "acessorio", status: "emprestado" },


  { id: 9, nome: "Microfone Condensador Shure MV7", tipo: "audio", status: "disponivel" },
  { id: 10, nome: "Interface de Áudio Focusrite Scarlett 2i2", tipo: "audio", status: "manutencao" },
  { id: 11, nome: "Monitor LG 24\" Full HD", tipo: "monitor", status: "disponivel" },
  { id: 12, nome: "Monitor Samsung 27\" Curvo", tipo: "monitor", status: "emprestado" },
  { id: 13, nome: "Teclado Mecânico Keychron K2", tipo: "periferico", status: "disponivel" },

  { id: 14, nome: "Mouse Logitech MX Master 3", tipo: "periferico", status: "disponivel" },
  { id: 15, nome: "Roteador TP-Link Archer AX20", tipo: "rede", status: "manutencao" },
  { id: 16, nome: "Switch Gerenciável Cisco SG110", tipo: "rede", status: "disponivel" },
  { id: 17, nome: "HD Externo Seagate 2TB", tipo: "armazenamento", status: "emprestado" },
  { id: 18, nome: "Pendrive SanDisk Ultra 128GB", tipo: "armazenamento", status: "disponivel" },

  { id: 19, nome: "Raspberry Pi 4 Model B", tipo: "computador", status: "manutencao" },
  { id: 20, nome: "Arduino Uno R3", tipo: "computador", status: "disponivel" }
];


const ROTAS_SIMULADAS = {
  "GET /equipamentos": () => BANCO_EQUIPAMENTOS
};

const ROTULOS_STATUS = {
  disponivel: "Disponível",
  emprestado: "Emprestado",
  manutencao: "Em manutenção"
};


const btnCarregar = document.getElementById("btn-carregar");

const mensagem = document.getElementById("mensagem");

const respostaJson = document.getElementById("resposta-json");

const filtroStatus = document.getElementById("filtro-status");

const corpoTabela = document.getElementById("corpo-tabela");


let equipamentos = [];

function criarResposta(status, corpo) {
  const texto = JSON.stringify(corpo, null, 2);
  return {
    ok: status >= 200 && status < 300,
    status: status,
    text: async () => texto,
    json: async () => JSON.parse(texto)
  };
}


function fetchSimulado(url, opcoes = {}) {
  const metodo = (opcoes.method || "GET").toUpperCase();
  
  const chave = `${metodo} ${url}`;

  return new Promise((resolve) => {
    setTimeout(() => {
      const rota = ROTAS_SIMULADAS[chave];


      if (!rota) {
        resolve(criarResposta(404, { erro: "Rota não encontrada" }));
        return;

      }
      resolve(criarResposta(200, rota()));
    }, 500);
  });
}

async function carregarEquipamentos() {
  btnCarregar.disabled = true;

  mensagem.textContent = "Carregando dados...";

  try {
    const resposta = await fetchSimulado(ENDPOINT_EQUIPAMENTOS, { method: "GET" });


    const texto = await resposta.text();
    respostaJson.textContent = texto;


    if (!resposta.ok) {
      throw new Error(`Falha na requisição (status ${resposta.status})`);
    }

    equipamentos = await resposta.json();
    mensagem.textContent = `${equipamentos.length} equipamentos carregados.`;
  } catch (erro) {

    equipamentos = [];
    mensagem.textContent = erro.message;
  } finally {
    btnCarregar.disabled = false;
    renderizarTabela();
  }
}


function renderizarTabela() {
  const statusSelecionado = filtroStatus.value;

  const filtrados = statusSelecionado === "todos"
    ? equipamentos
    : equipamentos.filter((eq) => eq.status === statusSelecionado);

  corpoTabela.innerHTML = "";

  if (filtrados.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = equipamentos.length === 0
      ? "Nenhum dado carregado."

      : "Nenhum equipamento com este status.";
    tr.appendChild(td);
    corpoTabela.appendChild(tr);

    return;
  }

  for (const eq of filtrados) {
    const tr = document.createElement("tr");
    const valores = [
      eq.id,
      eq.nome,
      eq.tipo,
      ROTULOS_STATUS[eq.status] || eq.status
    ];

    for (const valor of valores) {
      const td = document.createElement("td");
      td.textContent = valor;
      tr.appendChild(td);
    }

    corpoTabela.appendChild(tr);
  }
}


btnCarregar.addEventListener("click", carregarEquipamentos);


filtroStatus.addEventListener("change", renderizarTabela);


renderizarTabela();