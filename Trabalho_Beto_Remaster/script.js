const urlApi = "https://jsonplaceholder.typicode.com";
const chaveCache = "dados-jsonplaceholder";

// Listas que guardam os dados depois de carregar
let usuarios = [];
let posts = [];
let comentarios = [];

// ---------- Carregar os dados ----------

async function carregarDados() {
  const dadosSalvos = localStorage.getItem(chaveCache);

  if (dadosSalvos) {
    return JSON.parse(dadosSalvos);
  }

  // Se não tinha nada salvo, busca na internet, um de cada vez
  const respostaUsuarios = await fetch(urlApi + "/users");
  const listaUsuarios = await respostaUsuarios.json();

  const respostaPosts = await fetch(urlApi + "/posts");
  const listaPosts = await respostaPosts.json();

  const respostaComentarios = await fetch(urlApi + "/comments");
  const listaComentarios = await respostaComentarios.json();

  const dados = {
    users: listaUsuarios,
    posts: listaPosts,
    comments: listaComentarios
  };

  // Salva no navegador para não precisar buscar de novo
  localStorage.setItem(chaveCache, JSON.stringify(dados));

  return dados;
}

// ---------- Funções de apoio ----------

function fotoDoUsuario(id) {
  return "https://i.pravatar.cc/150?img=" + id;
}

function nomeDoAutor(post) {
  const autor = usuarios.find(function (usuario) {
    return usuario.id === post.userId;
  });

  if (autor) {
    return autor.name;
  } else {
    return "Autor desconhecido";
  }
}

function contarComentarios() {
  const total = comentarios.reduce(function (soma, comentario) {
    return soma + 1;
  }, 0);

  return total;
}

// Cria um elemento HTML (tag), com classe e texto opcionais
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);

  if (classe) {
    elemento.className = classe;
  }

  if (texto) {
    elemento.textContent = texto;
  }

  return elemento;
}

// ---------- Mostrar na tela ----------

function mostrarNaTela(listaUsuarios, listaPosts) {
  const caixaUsuarios = document.getElementById("lista-usuarios");
  const gridPosts = document.getElementById("grid-posts");

  // Limpa o que já estava na tela
  caixaUsuarios.innerHTML = "";
  gridPosts.innerHTML = "";

  // Cria um card para cada usuário
  listaUsuarios.forEach(function (usuario) {
    const card = criarElemento("div", "usuario");
    card.addEventListener("click", function () {
        mostrarUsuario(usuario.id)
    });

    const foto = criarElemento("img");
    foto.src = fotoDoUsuario(usuario.id);
    foto.alt = "Foto de " + usuario.name;

    const info = criarElemento("div", "usuario-info");
    const nome = criarElemento("strong", "", usuario.name);
    const email = criarElemento("span", "", usuario.email);

    info.appendChild(nome);
    info.appendChild(email);

    card.appendChild(foto);
    card.appendChild(info);
    caixaUsuarios.appendChild(card);
  });

  // Cria um card para cada post
  listaPosts.forEach(function (post) {
    const card = criarElemento("article", "post");

    const titulo = criarElemento("h3", "", post.title);
    const autor = criarElemento("p", "autor", nomeDoAutor(post));

    card.appendChild(titulo);
    card.appendChild(autor);

    // Ao clicar no card, abre os detalhes do post
    card.addEventListener("click", function () {
      mostrarPost(post.id);
    });

    gridPosts.appendChild(card);
  });

  // Atualiza o texto do topo
  const contador = document.getElementById("contador");
  contador.textContent =
    "Carregados: " + usuarios.length + " usuários, " +
    posts.length + " posts e " +
    contarComentarios() + " comentários";
}

// ---------- Detalhes de um post ----------

function mostrarPost(id) {
  // Acha o post pelo id
  const post = posts.find(function (item) {
    return item.id === id;
  });

  // Pega só os comentários desse post
  const comentariosDoPost = comentarios.filter(function (comentario) {
    return comentario.postId === id;
  });

  const conteudo = document.getElementById("conteudo-detalhe");
  conteudo.innerHTML = "";

  const tituloPost = criarElemento("h2", "", post.title);
  const textoPost = criarElemento("p", "", post.body);

  conteudo.appendChild(tituloPost);
  conteudo.appendChild(textoPost);

  // Cria um bloco para cada comentário
  comentariosDoPost.forEach(function (comentario) {
    const caixa = criarElemento("div", "comentario");
    const nome = criarElemento("strong", "", comentario.name);
    const texto = criarElemento("p", "", comentario.body);

    caixa.appendChild(nome);
    caixa.appendChild(texto);
    conteudo.appendChild(caixa);
  });

  // Esconde a lista e mostra os detalhes
  document.getElementById("lista").hidden = true
  document.getElementById("detalhe").hidden = false
}

function voltarParaLista() {
  document.getElementById("lista").hidden = false
  document.getElementById("detalhe").hidden = true
}

// ---------- Busca ----------

function aplicarBusca() {
  const campoBusca = document.getElementById("busca");
  const trecho = campoBusca.value.trim().toLowerCase();

  // Usuários cujo nome ou e-mail contém o trecho
  const usuariosFiltrados = usuarios.filter(function (usuario) {
    const nome = usuario.name.toLowerCase();
    const email = usuario.email.toLowerCase();

    return nome.includes(trecho) || email.includes(trecho);
  });

  // Posts cujo autor tem o nome com o trecho
  const postsFiltrados = posts.filter(function (post) {
    const autor = usuarios.find(function (usuario) {
      return usuario.id === post.userId;
    });

    if (autor) {
      return autor.name.toLowerCase().includes(trecho) || 
      autor.email.toLowerCase().includes(trecho) ||
      post.id.toString().includes(trecho)
    } else {
      return false;
    }
  });

  mostrarNaTela(usuariosFiltrados, postsFiltrados);
}


function mostrarUsuario(id) {
    const usuario = usuarios.find(function (usuarioDaLista) {
        return usuarioDaLista.id === id;
    });

    const postsUsuario = posts.filter(function (post) {
        return post.userId === id;
    });

    mostrarPerfilUsuario(usuario, postsUsuario);
}

function mostrarPerfilUsuario(usuario, postsUsuario){
    const conteudo = document.getElementById('conteudo-detalhe')
    conteudo.innerHTML = ''

    const foto = criarElemento('img')
    foto.src = fotoDoUsuario(usuario.id)
    foto.alt = 'Foto de ' + usuario.name

    const nome = criarElemento('h2', '', usuario.name)
    const email = criarElemento('p', '', usuario.email)

    conteudo.appendChild(foto)
    conteudo.appendChild(nome)
    conteudo.appendChild(email)

    postsUsuario.forEach(function (post){
        const caixaPost = criarElemento('div', 'post')
        const tituloPost = criarElemento('h3')
        const textoPost = criarElemento('p')

        tituloPost.textContent = post.title
        textoPost.textContent = post.body

        caixaPost.appendChild(tituloPost)
        caixaPost.appendChild(textoPost)
        conteudo.appendChild(caixaPost)

        const comentariosDoPost = comentarios.filter(function (comentario){
            return comentario.postId === post.id
        })

        comentariosDoPost.forEach(function (comentario){
            const caixaComentario = criarElemento('div', 'comentario')
            const nomeAutor = criarElemento('strong')
            const textoComentario = criarElemento('p')

            nomeAutor.textContent = comentario.name
            textoComentario.textContent = comentario.body

            caixaComentario.appendChild(nomeAutor)
            caixaComentario.appendChild(textoComentario)

            caixaPost.appendChild(caixaComentario)
        })
    })

    document.getElementById('lista').hidden = true
    document.getElementById('detalhe').hidden = false



}

// ---------- Começo do programa ----------

async function iniciar() {
  try {
    const dados = await carregarDados();

    usuarios = dados.users;
    posts = dados.posts;
    comentarios = dados.comments;

    mostrarNaTela(usuarios, posts);

    const campoBusca = document.getElementById("busca");
    campoBusca.addEventListener("input", aplicarBusca);

    const botaoVoltar = document.getElementById("voltar");
    botaoVoltar.addEventListener("click", voltarParaLista);
  } catch (erro) {
    console.error(erro);
    const contador = document.getElementById("contador");
    contador.textContent = "Erro ao carregar os dados. Veja o console.";
  }
}

iniciar();