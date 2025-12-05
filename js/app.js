
/* Bookflix — Frontend only (no backend). Plain JS, no dependencies. */

const booksUrl = "data/books.json"; // default local data file (replace with your own)
let books = [];
let showingFavs = false;

const el = {
  grid: document.getElementById("grid"),
  cardTemplate: document.getElementById("cardTemplate"),
  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
  count: document.getElementById("count"),
  modal: document.getElementById("modal"),
  modalBody: document.getElementById("modalBody"),
  modalClose: document.getElementById("modalClose"),
  showFavsBtn: document.getElementById("showFavsBtn"),
  clearFavsBtn: document.getElementById("clearFavsBtn"),
  importBtn: document.getElementById("importBtn"),
  fileInput: document.getElementById("fileInput")
};

function loadJSON(url){
  return fetch(url).then(r => {
    if(!r.ok) throw new Error("No se pudo cargar " + url + " (status " + r.status + ")");
    return r.json();
  });
}

function saveBooksToLocal(bks){
  localStorage.setItem("bookflix_books", JSON.stringify(bks));
}

function loadBooksFromLocalOrDefault(){
  const stored = localStorage.getItem("bookflix_books");
  if(stored){
    try{
      const parsed = JSON.parse(stored);
      if(Array.isArray(parsed) && parsed.length) {
        books = parsed;
        return Promise.resolve();
      }
    }catch(e){ console.warn("JSON local inválido, se cargará el archivo por defecto."); }
  }
  return loadJSON(booksUrl).then(data => { books = data; });
}

function getFavoriteIds(){
  try{
    const s = localStorage.getItem("bookflix_favs") || "[]";
    return JSON.parse(s);
  }catch(e){ return []; }
}

function toggleFavorite(id){
  const favs = new Set(getFavoriteIds());
  if(favs.has(id)) favs.delete(id); else favs.add(id);
  localStorage.setItem("bookflix_favs", JSON.stringify(Array.from(favs)));
  render();
}

function clearFavorites(){
  localStorage.removeItem("bookflix_favs");
  render();
}

function formatTags(tags){
  if(!tags || !tags.length) return "";
  return tags.map(t => "#" + t).join(" ");
}

function createCard(book){
  const tmpl = el.cardTemplate.content.cloneNode(true);
  const art = tmpl.querySelector(".card");
  const img = tmpl.querySelector("img.cover");
  const title = tmpl.querySelector(".title");
  const author = tmpl.querySelector(".author");
  const year = tmpl.querySelector(".year");
  const tags = tmpl.querySelector(".tags");
  const favBtn = tmpl.querySelector(".favBtn");
  const detailsBtn = tmpl.querySelector(".detailsBtn");

  img.src = book.cover || "https://via.placeholder.com/400x600?text=No+Cover";
  img.alt = book.title + " — portada";
  title.textContent = book.title || "Sin título";
  author.textContent = book.author ? "Autor: " + book.author : "";
  year.textContent = book.year ? "Año: " + book.year : "";
  tags.textContent = formatTags(book.tags || []);

  const favs = new Set(getFavoriteIds());
  const isFav = favs.has(book.id);
  favBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
  favBtn.title = isFav ? "Quitar favorito" : "Agregar a favoritos";
  favBtn.addEventListener("click", () => { toggleFavorite(book.id); });

  detailsBtn.addEventListener("click", () => {
    showModal(book);
  });

  return tmpl;
}

function showModal(book){
  el.modalBody.innerHTML = `
    <h2>${escapeHtml(book.title || "Sin título")}</h2>
    <p><strong>Autor:</strong> ${escapeHtml(book.author || "Desconocido")}</p>
    <p><strong>Año:</strong> ${escapeHtml(String(book.year || '—'))}</p>
    <p><strong>Descripción:</strong></p>
    <p>${escapeHtml(book.description || "Sin descripción")}</p>
    <p><strong>Etiquetas:</strong> ${escapeHtml((book.tags||[]).join(", "))}</p>
    <p><strong>ISBN / ID:</strong> ${escapeHtml(String(book.id || '—'))}</p>
  `;
  el.modal.setAttribute("aria-hidden", "false");
  el.modal.focus && el.modal.focus();
}

function hideModal(){
  el.modal.setAttribute("aria-hidden", "true");
  el.modalBody.innerHTML = "";
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; });
}

function applySearchSortFilter(list){
  const q = el.searchInput.value.trim().toLowerCase();
  let res = list.filter(b => {
    if(!q) return true;
    const hay = [b.title, b.author, (b.tags||[]).join(" "), b.description].filter(Boolean).join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  });

  const sort = el.sortSelect.value;
  if(sort === "title-asc") res.sort((a,b) => (a.title||'').localeCompare(b.title||''));
  if(sort === "title-desc") res.sort((a,b) => (b.title||'').localeCompare(a.title||''));
  if(sort === "year-desc") res.sort((a,b)=> (b.year||0)-(a.year||0));
  if(sort === "year-asc") res.sort((a,b)=> (a.year||0)-(b.year||0));

  return res;
}

function render(){
  const favIds = new Set(getFavoriteIds());
  let list = books.slice(); // copy
  if(showingFavs){
    list = list.filter(b => favIds.has(b.id));
  }
  list = applySearchSortFilter(list);

  el.grid.innerHTML = "";
  if(!list.length){
    el.grid.innerHTML = '<p class="empty">No se encontraron libros.</p>';
  } else {
    const frag = document.createDocumentFragment();
    list.forEach(book => {
      const node = createCard(book);
      frag.appendChild(node);
    });
    el.grid.appendChild(frag);
  }
  el.count.textContent = `${list.length} libros mostrados (${books.length} totales)`;
}

function handleImportFile(file){
  const reader = new FileReader();
  reader.onload = e => {
    try{
      const parsed = JSON.parse(e.target.result);
      if(!Array.isArray(parsed)) throw new Error("El JSON debe contener un array de libros");
      // Validate IDs and basic shape
      const valid = parsed.map((b, i) => ({
        id: b.id ?? ("imp_"+i),
        title: b.title ?? "Sin título",
        author: b.author ?? "",
        year: b.year ?? null,
        cover: b.cover ?? null,
        tags: Array.isArray(b.tags) ? b.tags : (b.tags ? [String(b.tags)] : []),
        description: b.description ?? ""
      }));
      books = valid;
      saveBooksToLocal(books);
      showingFavs = false;
      render();
      alert("Importación exitosa: " + books.length + " libros cargados. Se guardaron en localStorage para esta web.");
    }catch(err){
      alert("Error al importar: " + err.message);
    }
  };
  reader.readAsText(file);
}

function init(){
  // UI events
  el.searchInput.addEventListener("input", render);
  el.sortSelect.addEventListener("change", render);
  el.modalClose.addEventListener("click", hideModal);
  el.modal.addEventListener("click", (e)=> { if(e.target === el.modal) hideModal(); });
  el.showFavsBtn.addEventListener("click", () => { showingFavs = !showingFavs; el.showFavsBtn.textContent = showingFavs ? "Mostrar todos" : "Mostrar favoritos"; render(); });
  el.clearFavsBtn.addEventListener("click", ()=> { if(confirm('Borrar favoritos guardados?')) clearFavorites(); });
  el.importBtn.addEventListener("click", ()=> el.fileInput.click());
  el.fileInput.addEventListener("change", (e)=> { const f = e.target.files[0]; if(f) handleImportFile(f); e.target.value = ""; });

  // load books
  loadBooksFromLocalOrDefault().then(()=>{
    render();
  }).catch(err=>{
    console.error(err);
    el.grid.innerHTML = '<p class="empty">No se pudo cargar el listado de libros. Revisa <code>data/books.json</code> y la consola.</p>';
  });
}

// init on DOM ready
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
