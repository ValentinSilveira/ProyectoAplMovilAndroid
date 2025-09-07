const baseURL = "https://babytracker.develotion.com/";
const imagenesURL = "https://babytracker.develotion.com/imgs/";
let tokeUsuarioActual = "";
let idUsuarioActual;
let usuarioLogueado = null;
let MAP = null;
let posicionUsuario = {
  latitud: -34.903816878014354,
  longitud: -56.19059048108193,
};

const MENU = document.querySelector("#menu");
const ROUTER = document.querySelector("#ruteo");
const NAV = document.querySelector("#nav");
const PANTALLA_HOME = document.querySelector("#pantalla-home");
const PANTALLA_LOGIN = document.querySelector("#pantalla-login");
const PANTALLA_REGISTRO = document.querySelector("#pantalla-registro");
const PANTALLA_AGREGAR_EVENTO = document.querySelector("#pantalla-agregar-evento");
const PANTALLA_LISTAR_EVENTO = document.querySelector("#pantalla-listar-eventos");
const PANTALLA_INFORME_EVENTO = document.querySelector("#pantalla-informe-eventos");
const PANTALLA_MAPA = document.querySelector("#pantalla-mapa");
const COMBO_DEPARTAMENTOS = document.querySelector("#slcDepartamento");
const COMBO_CATEGORIAS = document.querySelector("#slcCategorias");

inicializar();

function inicializar() {
  suscribirmeAEventos();
  cargarDepartamentos();
}

function suscribirmeAEventos() {
  ROUTER.addEventListener("ionRouteDidChange", navegar);
}

/* Actualizar usuario logueado */
function actualizarUsuarioLogueadoDesdeLocalStorage() {
  const usuarioGuardadoEnLocalStorage = localStorage.getItem("APPUsuarioLogueado");
  if (usuarioGuardadoEnLocalStorage) {
    usuarioLogueado = JSON.parse(usuarioGuardadoEnLocalStorage);
    idUsuarioActual = usuarioLogueado.id;
    tokeUsuarioActual = usuarioLogueado.apiKey;
  } else {
    usuarioLogueado = null;
    idUsuarioActual = null;
    tokeUsuarioActual = null;
  }
}

function actualizarUsuarioLogueadoDesdeLocalStorage() {
  const usuarioGuardadoEnLocalStorage = localStorage.getItem("APPUsuarioLogueado");
  if (usuarioGuardadoEnLocalStorage) {
    usuarioLogueado = JSON.parse(usuarioGuardadoEnLocalStorage);
    tokeUsuarioActual = usuarioLogueado.apiKey;
    idUsuarioActual = usuarioLogueado.id;
  } else {
    usuarioLogueado = null;
  }
}

/* Ruteo */
function navegar(evento) {
  actualizarUsuarioLogueadoDesdeLocalStorage();
  actualizarMenu();
  ocultarPantallas();
  const ruta = evento.detail.to;

  if (usuarioLogueado && (ruta === "/" || ruta === "/login")) {
    NAV.setRoot("page-listar-evento");
    listarEventos();
  } else {
    switch (ruta) {
      case "/":
      case "/login":
        PANTALLA_LOGIN.style.display = "block";
        break;
      case "/registro":
        PANTALLA_REGISTRO.style.display = "block";
        break;
      case "/agregarEvento":
        PANTALLA_AGREGAR_EVENTO.style.display = "block";
        break;
      case "/listarEventos":
        PANTALLA_LISTAR_EVENTO.style.display = "block";
        break;
      case "/mostrarMapa":
        PANTALLA_MAPA.style.display = "block";
        break;
      case "/informeEventos":
        PANTALLA_INFORME_EVENTO.style.display = "block";
        break;
    }
  }
}

/* Interfaz de usuario - Menú */
function ocultarOpcionesMenu() {
  document.querySelector("#btnMenuLogin").style.display = "none";
  document.querySelector("#btnMenuRegistro").style.display = "none";
  document.querySelector("#btnMenuAgregarEvento").style.display = "none";
  document.querySelector("#btnMenuInformeEventos").style.display = "none";
  document.querySelector("#btnMenuMostrarMapa").style.display = "none";
  document.querySelector("#btnMenuVolver").style.display = "none";
  document.querySelector("#btnMenuCerrarSesion").style.display = "none";
}

/* Actualizar mapa */
function actualizarMenu() {
  ocultarOpcionesMenu();
  if (usuarioLogueado) {
    document.querySelector("#btnMenuAgregarEvento").style.display = "block";
    document.querySelector("#btnMenuInformeEventos").style.display = "block";
    document.querySelector("#btnMenuMostrarMapa").style.display = "block";
    document.querySelector("#btnMenuVolver").style.display = "block";
    document.querySelector("#btnMenuCerrarSesion").style.display = "block";
  } else {
    document.querySelector("#btnMenuLogin").style.display = "block";
    document.querySelector("#btnMenuRegistro").style.display = "block";
  }
}

/* Ocultar pantallas */
function ocultarPantallas() {
  PANTALLA_HOME.style.display = "none";
  PANTALLA_LOGIN.style.display = "none";
  PANTALLA_REGISTRO.style.display = "none";
  PANTALLA_AGREGAR_EVENTO.style.display = "none";
  PANTALLA_LISTAR_EVENTO.style.display = "none";
  PANTALLA_INFORME_EVENTO.style.display = "none";
  PANTALLA_MAPA.style.display = "none";
}

/* Menu */
function cerrarMenu() {
  MENU.close();
}

/* ************************************************************************************** */


/* REGISTRARSE */
document.querySelector("#btnRegistroRegistrarse").addEventListener("click", registrarse);
function registrarse() {
  const nombre = document.querySelector("#txtRegistroNombre").value;
  const password = document.querySelector("#txtRegistroPassword").value;
  const departamento = document.querySelector("#slcDepartamento").value;
  const ciudad = document.querySelector("#slcCiudad").value;

  if (nombre != "" && password != "" && departamento != null && ciudad != null) {
    const url = baseURL + "usuarios.php";
    const datosUsuario = {
      usuario: nombre,
      password: password,
      idDepartamento: departamento,
      idCiudad: ciudad,
    };

    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datosUsuario),
    })
      .then((response) => {
        if (!response.ok) {
          if (response.status === 409) {
            throw new Error("Usuario ya registrado");
          } else {
            throw new Error("Error en la solicitud: " + response.statusText);
          }
        }
        return response.json();
      })
      .then((data) => {
        loginAutomatico(nombre, password);
      })
      .catch((error) => {
        if (error.message === "Usuario ya registrado") {
          mostrarToast(
            "ERROR",
            "Error",
            "El usuario ya está registrado. Por favor, intente con otro nombre de usuario."
          );
        } else {
          console.error("Error al registrar usuario:", error);
          mostrarToast("ERROR", "Error", "Error al registrar usuario. Por favor, intente nuevamente.");
        }
      });
  } else {
    mostrarToast("ERROR", "Error", "Debe completar todos los campos.");
  }
}
function loginAutomatico(usuario, password) {
  const url = baseURL + "login.php";
  const datosUsuario = {
    usuario: usuario,
    password: password,
  };

  fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datosUsuario),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.codigo == 409) {
        mostrarToast("ERROR", "Error", "Usuario y/o contraseña inválidos.");
      } else {
        tokeUsuarioActual = data.apiKey;
        idUsuarioActual = data.id;
        usuarioLogueado = { id: idUsuarioActual, apiKey: tokeUsuarioActual, usuario: usuario };

        localStorage.setItem("APPUsuarioLogueado", JSON.stringify(usuarioLogueado));

        vaciarCamposRegistro();
        mostrarToast("SUCCESS", "Registro exitoso", "Ya ha iniciado sesión.");
        NAV.setRoot("page-listar-evento");
        listarEventos();
        NAV.popToRoot();
      }
    })
    .catch((error) => {
      console.error("Error details:", error);
      mostrarToast("ERROR", "Error", "Por favor, intente nuevamente.");
    });
}

/* Vaciar campos registro */
function vaciarCamposRegistro() {
  document.querySelector("#txtRegistroNombre").value = "";
  document.querySelector("#txtRegistroPassword").value = "";
  document.querySelector("#slcDepartamento").value = "";
  document.querySelector("#slcCiudad").value = "";
}
/* ************************************************************************************** */

/*se cargan lo departamentos en el formulario de registro*/
function cargarDepartamentos() {
  const url = baseURL + "departamentos.php";
  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => response.json())
    .then((data) => {
      COMBO_DEPARTAMENTOS.innerHTML = '<option value="">Seleccione el departamento</option>';
      if (data.departamentos) {
        data.departamentos.forEach((departamento) => {
          let option = document.createElement("ion-select-option");
          option.value = departamento.id;
          option.textContent = departamento.nombre;
          COMBO_DEPARTAMENTOS.appendChild(option);
        });
      } else {
        console.error("Error en la respuesta de la API", data);
      }
    })
    .catch((error) => console.error("Error al obtener los departamentos:", error));
}

COMBO_DEPARTAMENTOS.addEventListener("ionChange", cargarCiudades);

/*se cargan las ciudades en el formulario de registro*/
function cargarCiudades() {
  const selectCiudad = document.querySelector("#slcCiudad");
  const idDepartamento = COMBO_DEPARTAMENTOS.value;
  const url = `${baseURL}ciudades.php?idDepartamento=${idDepartamento}`;
  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  })
    .then((response) => response.json())
    .then((data) => {
      selectCiudad.innerHTML = '<ion-select-option value="">Seleccione una ciudad</ion-select-option>';
      if (data.ciudades) {
        data.ciudades.forEach((ciudad) => {
          let option = document.createElement("ion-select-option");
          option.value = ciudad.id;
          option.textContent = ciudad.nombre;
          selectCiudad.appendChild(option);
        });
      } else {
        console.error("Error en la respuesta de la API", data);
      }
    })
    .catch((error) => console.error("Error al obtener las ciudades:", error));
}

/* ************************************************************************************** */

/* LOGIN */
document.querySelector("#btnLoginIngresar").addEventListener("click", login);
function login() {
  const usuarioIngresado = document.querySelector("#txtLoginUsuario").value;
  const passwordIngesada = document.querySelector("#txtLoginPassword").value;
  if (usuarioIngresado && passwordIngesada) {
    const url = baseURL + "login.php";
    const datosUsuario = {
      usuario: usuarioIngresado,
      password: passwordIngesada,
    };
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datosUsuario),
    })
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        console.log(data);
        if (data.codigo == 409) {
          mostrarToast("ERROR", "Error", "Usuario y/o contraseña inválidos.");
        } else {
          tokeUsuarioActual = data.apiKey;
          idUsuarioActual = data.id;
          usuarioLogueado = { id: idUsuarioActual, apiKey: tokeUsuarioActual, usuario: usuarioIngresado };

          localStorage.setItem("APPUsuarioLogueado", JSON.stringify(usuarioLogueado));

          vaciarCamposLogin();
          mostrarToast("SUCCESS", "Ingreso exitoso", "Se ha iniciado sesión.");
          NAV.setRoot("page-listar-evento");
          listarEventos();
          NAV.popToRoot();
        }
      })
      .catch((error) => {
        console.error("Error details:", error);
        mostrarToast("ERROR", "Error", "Por favor, intente nuevamente.");
      });
  } else {
    mostrarToast("ERROR", "Error", "Debe completar todos los campos.");
  }
}

/* Vaciar campos login */
function vaciarCamposLogin() {
  document.querySelector("#txtLoginUsuario").value = "";
  document.querySelector("#txtLoginPassword").value = "";
}

/* Logout */
function cerrarSesion() {
  cerrarMenu();
  localStorage.clear();
  usuarioLogueado = null;
  NAV.setRoot("page-login");
  NAV.popToRoot();
}


/* ************************************************************************************** */


/* Agregar evento */
document.querySelector("#btnAgregarEvento").addEventListener("click", agregarEvento);
function agregarEvento() {
  const categoriaSeleccionada = document.querySelector("#slcCategorias").value;
  const fechaYHoraIngresada = document.querySelector("#fechaIngresada").value;
  const detalleIngresado = document.querySelector("#detalleIngresado").value;

  // Validación de campos vacíos
  if (!categoriaSeleccionada) {
    mostrarToast("ERROR", "Campos incompletos", "Por favor, seleccione una categoría.");
    return;
  }

  // Validación de fecha
  let fechaIngresada;
  if (!fechaYHoraIngresada) {
    fechaIngresada = new Date();
  } else {
    fechaIngresada = new Date(fechaYHoraIngresada);
    const fechaActual = new Date();

    if (fechaIngresada > fechaActual) {
      mostrarToast("ERROR", "Fecha inválida", "No puedes ingresar un evento con una fecha futura.");
      return;
    }
  }

  const url = baseURL + "eventos.php";
  const datosEvento = {
    idCategoria: categoriaSeleccionada,
    idUsuario: idUsuarioActual,
    detalle: detalleIngresado,
    fecha: fechaYHoraIngresada,
  };

  fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
    body: JSON.stringify(datosEvento),
  })
    .then((response) => response.json())
    .then((data) => {
      console.log(data);
      mostrarToast("SUCCESS", "Ingreso exitoso", "Evento ingresado con éxito.");
      NAV.setRoot("page-listar-evento");
      listarEventos();
      vaciarCamposEvento();
      NAV.popToRoot();
    })
    .catch((error) => console.error("Error al agregar evento:", error));
}

/* Mostrar categoria al crear evento */
document.querySelector("#btnMenuAgregarEvento").addEventListener("click", cargarCategorias);
function cargarCategorias() {
  const url = baseURL + "categorias.php";
  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      COMBO_CATEGORIAS.innerHTML = '<option value="">Seleccione el categoria</option>';
      if (data.categorias) {
        data.categorias.forEach((categoria) => {
          let option = document.createElement("ion-select-option");
          option.value = categoria.id;
          option.textContent = categoria.tipo;
          COMBO_CATEGORIAS.appendChild(option);
        });
      } else {
        console.error("Error en la respuesta de la API", data);
      }
    })
    .catch((error) => console.error("Error al obtener los categorias:", error));
}

/* Listar evento */
function listarEventos() {
  const eventosContainer = document.querySelector("#eventosContainer");
  const url = `${baseURL}eventos.php?idUsuario=${idUsuarioActual}`;
  const urlCategorias = `${baseURL}categorias.php`;
  let nombreCategoria = "";

  eventosContainer.innerHTML = "";

  fetch(urlCategorias, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.categorias) {
        categorias = data.categorias;
      } else {
        console.error("Error en la respuesta de la API", data);
      }
    })
    .then(() => {
      return fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          apikey: tokeUsuarioActual,
          iduser: idUsuarioActual,
        },
      });
    })
    .then((response) => response.json())
    .then((data) => {
      if (data.eventos) {
        data.eventos.forEach((evento) => {
          let imagen = "";
          categorias.forEach((categoria) => {
            if (categoria.id === evento.idCategoria) {
              imagen = categoria.imagen;
              nombreCategoria = categoria.tipo;
            }
          });
          const card = document.createElement("ion-card");
          card.innerHTML = `
            <ion-card-header>
              <ion-card-title>Categoria: ${nombreCategoria}</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-thumbnail slot="start">
                <img src="https://babytracker.develotion.com/imgs/${imagen}.png" width="100"/>
              </ion-thumbnail>
              <p><strong>Detalle:</strong> ${evento.detalle}</p>
              <p><strong>Fecha:</strong> ${evento.fecha}</p>
            </ion-card-content>
            <ion-button class="btnEliminarEvento" data-id="${evento.id}" expand="full" color="danger">Eliminar</ion-button>
          `;
          eventosContainer.appendChild(card);
          const btnEliminarEvento = card.querySelector(".btnEliminarEvento");
          btnEliminarEvento.addEventListener("click", () => {
            const idEvento = evento.id;
            eliminarEvento(idEvento);
          });
        });
      } else {
        console.error("Error en la respuesta de la API", data);
      }
    })
    .catch((error) => console.error("Error al obtener eventos o categorías:", error));
}

/* Eliminar evento */
function eliminarEvento(idEvento) {
  const url = `${baseURL}eventos.php?idEvento=${idEvento}`;

  fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Evento eliminado:", data);
      listarEventos();
    })
    .catch((error) => console.error("Error al eliminar evento:", error));
}

/* ************************************************************************************** */


/* Vaciar campos */
function vaciarCamposEvento() {
  document.querySelector("#slcCategorias").value = "";
  document.querySelector("#fechaIngresada").value = "";
  document.querySelector("#detalleIngresado").value = "";
}

/* ************************************************************************************** */

function inicializarMapa() {
  if (!MAP) {
    MAP = L.map("mapaContainer");
    MAP.setView([posicionUsuario.latitud, posicionUsuario.longitud], 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {}).addTo(MAP);
  }
}
document.querySelector("#btnMenuMostrarMapa").addEventListener("click", mostrarMapa);
/* Mostrar mapa */
function mostrarMapa() {
  inicializarMapa();
  const url = baseURL + "plazas.php";
  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      data.plazas.forEach((plaza) => {
        const latitud = plaza.latitud;
        const longitud = plaza.longitud;
        const accesible = plaza.accesible;
        const aceptaMascotas = plaza.aceptaMascotas;

        let esAccesible = "";
        let acepMascotas = "";
        if (accesible == 1) {
          esAccesible = "Es accesible";
        } else {
          esAccesible = "No es accesible";
        }
        if (aceptaMascotas == 1) {
          acepMascotas = "Acepta mascotas";
        } else {
          acepMascotas = "No acepta mascotas";
        }
        L.marker([latitud, longitud]).addTo(MAP).bindPopup(`${esAccesible}<br>${acepMascotas}`);
      });

      if (data.plazas.length > 0) {
        MAP.setView([posicionUsuario.latitud, posicionUsuario.longitud], 13);
        L.marker([posicionUsuario.latitud, posicionUsuario.longitud])
          .addTo(MAP)
          .bindPopup(`Posicion actual`)
          .openPopup();
      }
    })
    .catch((error) => {
      console.error("Error al obtener las plazas:", error);
    });
}

/* ************************************************************************************** */

/* Informes de evento */
document.querySelector("#btnMenuInformeEventos").addEventListener("click", informeEventos);
function informeEventos() {
  const informeContainer = document.querySelector("#informeEventoContainer");
  const url = `${baseURL}eventos.php?idUsuario=${idUsuarioActual}`;

  informeContainer.innerHTML = "";

  // Contadores para los tipos de eventos
  let conteoPanales = 0;
  let conteoBiberones = 0;

  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Respuesta de la API:", data); // Verifica lo que está devolviendo la API

      if (data.eventos && data.eventos.length > 0) {
        data.eventos.forEach((evento) => {
          if (evento.idCategoria === 33 && evento.fecha) {
            conteoPanales++;
          } else if (evento.idCategoria === 35) {
            conteoBiberones++;
          }
        });
        const card = document.createElement("ion-card");
        card.innerHTML = `
            <ion-card-header>
              <ion-card-title>Informe de eventos</ion-card-title>
            </ion-card-header>
            <ion-card-content>
                <p><strong>Pañales:</strong> ${conteoPanales}</p>
                <p><strong>Biberones:</strong> ${conteoBiberones}</p>
              </ion-card-content>`;
        informeContainer.appendChild(card);
      } else {
        console.error("No se encontraron eventos o la respuesta de la API es incorrecta", data);
        informeContainer.innerHTML = "<p>No se encontraron eventos para mostrar.</p>";
      }
    })
    .catch((error) => {
      console.error("Error al obtener eventos:", error);
      informeContainer.innerHTML = "<p>Ocurrió un error al obtener los eventos.</p>";
    });
}
function informeEventos() {
  const informeContainer = document.querySelector("#informeEventoContainer");
  const url = `${baseURL}eventos.php?idUsuario=${idUsuarioActual}`;

  informeContainer.innerHTML = "";

  let conteoPanalesTotal = 0;
  let conteoPanalesDia = 0;
  let conteoBiberonesTotal = 0;
  let conteoBiberonesDia = 0;
  let horasTranscurridasPanal = 0;
  let horasTranscurridasBiberon = 0;

  fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      apikey: tokeUsuarioActual,
      iduser: idUsuarioActual,
    },
  })
    .then((response) => response.json())
    .then((data) => {
      console.log("Respuesta de la API:", data);

      if (data.eventos && data.eventos.length > 0) {
        let fechaUltimoPanal = null;
        let fechaUltimoBiberon = null;

        const fechaHoy = new Date();
        fechaHoy.setHours(0, 0, 0, 0);

        data.eventos.forEach((evento) => {
          const fechaDesdeAPI = new Date(evento.fecha);

          if (evento.idCategoria === 33) {
            // Pañales
            conteoPanalesTotal++;
            if (fechaDesdeAPI >= fechaHoy) {
              conteoPanalesDia++;
            }
            fechaUltimoPanal = fechaDesdeAPI;
          } else if (evento.idCategoria === 35) {
            // Biberones
            conteoBiberonesTotal++;
            if (fechaDesdeAPI >= fechaHoy) {
              conteoBiberonesDia++;
            }
            fechaUltimoBiberon = fechaDesdeAPI;
          }
        });

        if (fechaUltimoPanal) {
          const diferenciaPanal = Math.abs(new Date().getTime() - fechaUltimoPanal.getTime());
          horasTranscurridasPanal = diferenciaPanal / 1000 / 60 / 60;
        }

        if (fechaUltimoBiberon) {
          const diferenciaBiberon = Math.abs(new Date().getTime() - fechaUltimoBiberon.getTime());
          horasTranscurridasBiberon = diferenciaBiberon / 1000 / 60 / 60;
        }

        const card = document.createElement("ion-card");
        card.innerHTML = `
          <ion-card-header>
            <ion-card-title>Informe de eventos</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p><strong>Total de pañales cambiados:</strong> ${conteoPanalesTotal}</p>
            <p><strong>Pañales cambiados en el día:</strong> ${conteoPanalesDia}</p>
            <p><strong>Horas transcurridas desde el último pañal:</strong> ${horasTranscurridasPanal.toFixed(2)}</p>
            <p><strong>Total de biberones dados:</strong> ${conteoBiberonesTotal}</p>
            <p><strong>Biberones ingeridos en el día:</strong> ${conteoBiberonesDia}</p>
            <p><strong>Horas transcurridas desde el último biberón:</strong> ${horasTranscurridasBiberon.toFixed(2)}</p>
          </ion-card-content>`;
        informeContainer.appendChild(card);
      } else {
        mostrarToast("WARNING", "Falla", "No se encontraron eventos.");
        informeContainer.innerHTML = "<p>No se encontraron eventos para mostrar.</p>";
      }
    })
    .catch((error) => {
      console.error("Error al obtener eventos:", error);
      informeContainer.innerHTML = "<p>Ocurrió un error al obtener los eventos.</p>";
    });
}

/* Cerrar sesion por falta de token */
function cerrarSesionPorFaltaDeToken() {
  mostrarToast("ERROR", "No autorizado", "Se ha cerrado sesión por seguridad");
  cerrarSesion();
}


/* ************************************************************************************** */

/* Mensajes */
async function mostrarToast(tipo, titulo, mensaje) {
  const toast = document.createElement("ion-toast");
  toast.header = titulo;
  toast.message = mensaje;
  toast.position = "bottom";
  toast.duration = 2000;
  if (tipo === "ERROR") {
    toast.color = "danger";
  } else if (tipo === "SUCCESS") {
    toast.color = "success";
  } else if (tipo === "WARNING") {
    toast.color = "warning";
  }

  document.body.appendChild(toast);
  return toast.present();
}
