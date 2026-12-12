# 🎾⚽ EscritaSport — Gestão de Arenas e Aluguel de Quadras

Plataforma full-stack desenvolvida para gerir horários, quadras e reservas de arenas desportivas (Beach Tennis e Futsal). A aplicação conta com autenticação de administradores, grade interativa de ocupação em tempo real, validação estrita contra conflitos de horários, cálculo automático de custo proporcional e envio de comprovantes por e-mail via **Spring Mail**.

---

## 🚀 Funcionalidades

- **Autenticação e Controle de Sessão:** Cadastro e login de administradores integrados ao banco de dados, com proteção de rotas no front-end e redirecionamento automático para a grade de horários.
- **Grade de Horários em Tempo Real:** Visualização diária dos horários livres e ocupados por quadra, filtro por data, reserva rápida com escolha livre de início e fim da partida e cálculo automático do valor total.
- **Gestão de Quadras (CRUD):** Cadastro, listagem, edição e exclusão de quadras com nome, tipo de piso (areia, sintético, parquet, etc.) e tarifa por hora, com proteção contra exclusão de quadras que possuam reservas vinculadas.
- **Gestão e Auditoria de Reservas:** Criação, busca/filtro por cliente ou quadra, edição e cancelamento de reservas com cálculo proporcional do custo total no relatório.
- **Validação de Disponibilidade:** Bloqueio automático de sobreposição de horários (HTTP `409 Conflict`) tanto na criação quanto na edição de reservas.
- **Notificação por E-mail:** Envio automático de e-mail de confirmação ao cliente via **Spring Mail** no ato da reserva.

---

## 🛠️ Tecnologias Utilizadas

- **Back-end:** Java 17+, Spring Boot (Spring Web, Spring Data JPA, Spring Mail)
- **Front-end:** HTML5, CSS3, JavaScript (ES6+ / Fetch API)
- **Banco de Dados:** MySQL (`escrita_sport`) / H2 Database (testes)
- **Gerenciador de Dependências:** Maven

---

## 📋 Modelo de Dados (Entidades)

### 1. Usuário (`usuario`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `Long` | Identificador único (Auto Increment) |
| `nome` | `String` | Nome completo do gestor |
| `email` | `String` | E-mail único de acesso |
| `senha` | `String` | Senha (8 a 30 caracteres, com maiúscula, minúscula e número) |
| `cargo` | `String` | Perfil de acesso (padrão: `ADMIN`) |

### 2. Quadra (`quadra`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `Long` | Identificador único |
| `nome` | `String` | Nome ou número da quadra (ex: `"Quadra 01 - Beach Tennis"`) |
| `tipoPiso` | `String` | Tipo de superfície (ex: `"Areia"`, `"Grama Sintética"`) |
| `precoPorHora` | `BigDecimal` | Valor cobrado por cada hora de uso |

### 3. Reserva (`reservas`)

| Campo | Tipo | Descrição |
| :--- | :--- | :--- |
| `id` | `Long` | Identificador único |
| `quadra` | `Quadra` | Relacionamento `@ManyToOne` (`quadra_id`) com a quadra reservada |
| `nomeCliente` | `String` | Nome completo do cliente/atleta |
| `emailCliente` | `String` | E-mail obrigatório para envio da confirmação |
| `data` | `LocalDate` | Data do agendamento (`AAAA-MM-DD`) |
| `horaInicio` | `LocalTime` | Horário de início da partida (`HH:mm`) |
| `horaFim` | `LocalTime` | Horário de término da partida (`HH:mm`) |

---

## 🔌 Endpoints da API REST

### Usuários & Autenticação (`/api/usuarios`)
- `POST /api/usuarios/login` — Autentica o usuário (`email` e `senha`).
- `POST /api/usuarios` — Cadastra um novo usuário.
- `GET /api/usuarios` — Lista todos os usuários.
- `GET /api/usuarios/{id}` — Busca um usuário pelo ID.
- `PUT /api/usuarios/{id}` — Atualiza os dados de um usuário.
- `DELETE /api/usuarios/{id}` — Remove um usuário.

### Quadras (`/api/quadras`)
- `GET /api/quadras` — Lista todas as quadras cadastradas.
- `GET /api/quadras/{id}` — Busca detalhes de uma quadra específica.
- `POST /api/quadras` — Cadastra uma nova quadra.
- `PUT /api/quadras/{id}` — Atualiza os dados de uma quadra.
- `DELETE /api/quadras/{id}` — Remove uma quadra.

### Reservas (`/api/reservas`)
- `GET /api/reservas` — Lista todas as reservas agendadas.
- `GET /api/reservas/{id}` — Busca uma reserva pelo ID.
- `POST /api/reservas` — Cria uma nova reserva (valida conflito de horário e dispara e-mail).
- `PUT /api/reservas/{id}` — Edita uma reserva existente validando conflitos.
- `DELETE /api/reservas/{id}` — Cancela uma reserva.

---

## ⚙️ Como Executar o Projeto

### Pré-requisitos
- **JDK 17** ou superior instalado
- **Maven** instalado (ou uso do wrapper `./mvnw` incluído no projeto)
- **MySQL Server** em execução
- Conta de e-mail com **Senha de App** (ex: Gmail) para testes de envio SMTP

### Passo a passo

1. **Clone o repositório e acesse a pasta:**
   ```bash
   git clone https://github.com/Escrita67/EscritaSport.git
   cd EscritaSport
   ```

2. **Crie o banco de dados no MySQL:**
   Execute o script SQL de criação do banco `escrita_sport` e das tabelas `usuario`, `quadra` e `reservas`.

3. **Configure o banco e o Spring Mail:**
   No arquivo `src/main/resources/application.properties`, ajuste suas credenciais:
   ```properties
   # Banco de Dados MySQL
   spring.datasource.url=jdbc:mysql://localhost:3306/escrita_sport?useSSL=false&serverTimezone=America/Sao_Paulo
   spring.datasource.username=root
   spring.datasource.password=sua_senha_mysql

   # Spring Mail (SMTP)
   spring.mail.host=https://gmail.com
   spring.mail.port=587
   spring.mail.username=seu-email@gmail.com
   spring.mail.password=sua-senha-de-app
   spring.mail.properties.mail.smtp.auth=true
   spring.mail.properties.mail.smtp.starttls.enable=true
   ```

4. **Execute a aplicação:**
   ```bash
   ./mvnw spring-boot:run
   ```
   *(No Windows, você também pode usar `mvnw.cmd spring-boot:run`.)*

5. **Acesse no navegador:**
   - **Tela Inicial (Login):** `http://localhost:8080/`
   - **Grade de Horários:** `http://localhost:8080/grade-horario.html`

---

## 📌 Exemplo de Requisição (`POST /api/reservas`)

```json
{
  "quadra": { "id": 1 },
  "nomeCliente": "Carlos Silva",
  "emailCliente": "carlos.silva@email.com",
  "data": "2026-12-15",
  "horaInicio": "18:00",
  "horaFim": "19:30"
}
```

---

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se à vontade para usar e modificar.
