const DB_NAME = "RepositórioMidiaDB";
const STORE_NAME= "arquivos";
let db;

const uploadInput=document.getElementByld("uploadInput");
const galeria=document.getElementByld("galeria");
const statusVazio=document.getElementByld("statusVazio");
const filtroTipo=document.getElementByld("filtroTipo");
const buscaNome=document.getElementByld("buscaNome");
 // 1. Inicializa o banco de dados IndexedDB no navegador
 function iniciarDB(){
    const request= indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = (e)=>{
        db=e.target.result;
        if(!db.objectStoreNames.contains(STORE_NAME)){
            db.createObjectStore(STORE_NAME.{keyPath:"id", autoIncrement: true})
        }
    }
 };

 request.onsuccess=(e)=> {
    db=e.target.result;
    renderizarGaleria()
 };

 request.onerror=(e)=>{
    console.error("Erro ao abrir o IndexedDB:", e.target.error);
 };

 //2. Salva os arquivos selecionados no IndexedDB
 uploadInput.addEventListener("change", (e)=> {
    const arquivos=Array.from(e.target.files);
    if (!arquivos.length)return;

    const transaction=db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
 


    arquivos.forEach((arquivo)=> {
        const item = {
            nome: arquivo.name,
            tipo: arquivo.type.startsWith("video")? "video": "image",
            blob:arquivo,
            data:new Date().tolSOString()
        };
        store.add(item);
    });

    transaction.oncomplete = ()=>{
        uploadInput.value="";
        renderizarGaleria();
    }
});

//3. Busca, filtra e exibe os itens salvos
function renderizarGaleria(){
    const transaction=db.transaction([STORE_NAME], "readonly");
    const store=transaction.objectStore(STORE_NAME);
    const request =store.getAll();

    request.onsuccess=()=>{
        const itens=request.result;
        const tipoSelecionado=filtroTipo.value;
        const termoBusca=buscaNome.value.toLowerCase();

        const filtrados=itens.filter((item)=>{
            const bateTipo=tipoSelecionado==="todos"||item.tipo===tipoSelecionado;
            const bateNome=item.nome.toLowerCase().includes(termoBusca);
            return bateTipo && bateNome;
        });
        
        galeria.innerHTML="";
        statusVazio.style.display = filtrados.length ?"none": "block";

        filtrados.forEach((item)=>{
            const urlTemporaria=URL.createObjectURL(item.blob);

            const card=document.createElement("div");
            card.className="card";

            const midiaEl=item.tipo==="video"
            ?`<video src= "${urlTemporaria}" controls preload="metadata"></video>`
            :`<img src= "${urlTemporaria}" alt="${item.nome}" loading="lazy"/>`;

            const midiaEl = item.tipo === "video"
        ? `<video src="${urlTemporaria}" controls preload="metadata"></video>`
        : `<img src="${urlTemporaria}" alt="${item.nome}" loading="lazy" />`;

      card.innerHTML = `
        ${midiaEl}
        <div class="card-info">
          <span class="card-nome" title="${item.nome}">${item.nome}</span>
          <button class="btn-excluir" data-id="${item.id}">Excluir</button>
        </div>
      `;

      card.querySelector(".btn-excluir").addEventListener("click", () => {
        excluirItem(item.id);
      });

      galeria.appendChild(card);
    });
  };
}

// 4. Exclui um item do banco de dados
function excluirItem(id) {
  const transaction = db.transaction([STORE_NAME], "readwrite");
  const store = transaction.objectStore(STORE_NAME);
  store.delete(id);

  transaction.oncomplete = () => {
    renderizarGaleria();
  };
}

// Eventos de filtro e busca
filtroTipo.addEventListener("change", renderizarGaleria);
buscaNome.addEventListener("input", renderizarGaleria);

// Inicia a aplicação
iniciarDB();

        
