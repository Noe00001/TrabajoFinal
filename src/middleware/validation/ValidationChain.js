const AppError = require('../../utils/AppError');

/**
 * Patron Chain of Responsibility (implementacion propia):
 * Permite encadenar eslabones de validacion independientes sobre una peticion,
 * acumulando errores por campo antes de alcanzar el controlador.
 */
class ValidationHandler {
  #siguiente = null;

  enlazarSiguiente(manejador) {
    this.#siguiente = manejador;
    return manejador;
  }

  validar(req, errores) {
    // Sobrescrito por cada eslabon concreto
  }

  ejecutar(req, errores = []) {
    this.validar(req, errores);
    if (this.#siguiente) {
      return this.#siguiente.ejecutar(req, errores);
    }
    if (errores.length > 0) {
      throw new AppError(400, 'Datos inválidos', errores);
    }
    return true;
  }
}

class ParametroEnteroHandler extends ValidationHandler {
  #parametros;

  constructor(parametros = []) {
    super();
    this.#parametros = parametros;
  }

  validar(req, errores) {
    for (const nombre of this.#parametros) {
      const valor = String(req.params[nombre] ?? '').trim();
      if (!/^[1-9]\d*$/.test(valor)) {
        errores.push({
          campo: nombre,
          mensaje: `El parámetro ${nombre} debe ser un entero positivo`
        });
      } else {
        req.params[nombre] = Number(valor);
      }
    }
  }
}

class CuerpoObjetoHandler extends ValidationHandler {
  validar(req, errores) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      errores.push({
        campo: 'body',
        mensaje: 'El cuerpo de la petición debe ser un objeto JSON válido'
      });
    }
  }
}

class ReglaPersonalizadaHandler extends ValidationHandler {
  #fn;

  constructor(fn) {
    super();
    this.#fn = fn;
  }

  validar(req, errores) {
    if (errores.some((e) => e.campo === 'body')) return;
    this.#fn(req, errores);
  }
}

function construirMiddlewareCadena(primerEslabon) {
  return (req, res, next) => {
    try {
      primerEslabon.ejecutar(req, []);
      next();
    } catch (err) {
      next(err);
    }
  };
}

function validarParams(...nombres) {
  return construirMiddlewareCadena(new ParametroEnteroHandler(nombres));
}

function validarBodyConParams(nombresParams, fnReglas) {
  const inicio = nombresParams.length > 0
    ? new ParametroEnteroHandler(nombresParams)
    : new CuerpoObjetoHandler();

  let actual = inicio;
  if (nombresParams.length > 0) {
    actual = actual.enlazarSiguiente(new CuerpoObjetoHandler());
  }
  actual.enlazarSiguiente(new ReglaPersonalizadaHandler(fnReglas));

  return construirMiddlewareCadena(inicio);
}

module.exports = {
  ValidationHandler,
  ParametroEnteroHandler,
  CuerpoObjetoHandler,
  ReglaPersonalizadaHandler,
  construirMiddlewareCadena,
  validarParams,
  validarBodyConParams
};
