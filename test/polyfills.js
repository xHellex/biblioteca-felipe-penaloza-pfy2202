// El jsdom de Jest no implementa showModal()/close() de <dialog> (DialogoConfirmacion los usa).
// Como el navegador, close() devuelve el foco al elemento que lo tenía al abrir; si ese elemento
// ya no está en la página, el foco queda en <body>. No se imitan el fondo inerte ni Escape (Cypress)
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true
    this.focoAnterior = document.activeElement
  }
  HTMLDialogElement.prototype.close = function close(valor) {
    this.open = false
    if (valor !== undefined) this.returnValue = valor
    if (this.focoAnterior?.isConnected) this.focoAnterior.focus()
    else document.activeElement?.blur()
    this.focoAnterior = null
    this.dispatchEvent(new Event('close'))
  }
}
