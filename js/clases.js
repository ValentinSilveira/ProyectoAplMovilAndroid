class Usuario {
  constructor() {
    this.nombre = null;
    this.password = null;
    this.departamento = null;
    this.ciudad = null;
    this.token = null;
    this.id = null;
  }

  static parse(data = {}) {
    let instancia = new Usuario();

    if (data.nombre) {
      instancia.nombre = data.nombre;
    }
    if (data.password) {
      instancia.password = data.password;
    }
    if (data.departamento) {
      instancia.departamento = data.departamento;
    }
    if (data.ciudad) {
      instancia.ciudad = data.ciudad;
    }
    if (data.token) {
      instancia.token = data.token;
    }
    if (data.id) {
      instancia.id = data.id;
    }
    return instancia;
  }
}
