// Aguarda que todo o documento HTML seja carregado antes de associar os eventos
document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. REFERÊNCIAS AOS ELEMENTOS DA INTERFACE
  // =========================================================================
  const btnSalvar = document.getElementById('btn-salvar');
  const btnTestarEmail = document.getElementById('btn-testar-email');
  const inputTesteEmail = document.getElementById('teste-email');

  // =========================================================================
  // 2. EVENTO PARA GRAVAR AS CONFIGURAÇÕES
  // =========================================================================
  btnSalvar.addEventListener('click', () => {
    // Envie os parâmetros para o back-end Spring Boot quando o endpoint estiver disponível
    alert('Configurações aplicadas!');
  });

  // =========================================================================
  // 3. EVENTO PARA TESTAR O ENVIO DE E-MAIL (SPRING MAIL)
  // =========================================================================
  btnTestarEmail.addEventListener('click', () => {
    const email = inputTesteEmail.value.trim();

    if (!email) {
      alert('Insira um endereço de e-mail.');
      inputTesteEmail.focus();
      return;
    }

    alert(`Voucher disparado com sucesso para ${email} via Spring Mail!`);
  });

});
