/** Validaciones de forma compartidas por los servicios REST y GraphQL. */
export const esTexto = (valor) => typeof valor === 'string' && valor.length > 0
export const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0
export const esEnteroNoNegativo = (valor) => Number.isInteger(valor) && valor >= 0
