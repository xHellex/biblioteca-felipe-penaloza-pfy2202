/**
 * Si el valor es un ISBN-13 válido, guardado como 13 dígitos sin guiones: prefijo 978 o 979 y dígito
 * verificador correcto (los dígitos multiplicados por 1 y 3, alternando, suman un múltiplo de 10).
 */
export function esIsbn13(valor) {
  if (typeof valor !== 'string' || !/^97[89]\d{10}$/.test(valor)) return false
  const suma = [...valor].reduce((total, digito, indice) => total + Number(digito) * (indice % 2 === 0 ? 1 : 3), 0)
  return suma % 10 === 0
}
