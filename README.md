# Aplicação de Pagamento - CompreFácil

Microsserviços em Node.js para o e-commerce da CompreFácil, com comunicação assíncrona via RabbitMQ e persistência em PostgreSQL.

## Arquitetura

- **payment-service** (porta 3000): API REST que recebe solicitações de transação, persiste no Postgres e publica eventos no RabbitMQ.
- **notification-service** (porta 3001): consome eventos do RabbitMQ e "envia" notificações ao usuário (log no console + histórico via REST).
- **postgres**: armazena transações.
- **rabbitmq**: fila `notification.queue` (UI de gerenciamento em http://localhost:15672, guest/guest).

## Fluxo

1. Cliente envia `POST /transactions` ao payment-service.
2. payment-service grava a transação com status `PENDING` e publica evento `TRANSACTION_RECEIVED` na fila.
3. notification-service consome o evento e notifica o usuário sobre o recebimento.
4. Após um pequeno delay (simulando processamento), o payment-service atualiza o status para `SUCCESS` e publica `TRANSACTION_CONFIRMED`.
5. notification-service consome e notifica o usuário sobre a confirmação.

## Como executar

```bash
docker compose up --build
```

Aguarde até ver `payment-service listening on port 3000` e `notification-service listening on port 3001`.

## Endpoints

### Payment Service (http://localhost:3000)

- `GET /health`
- `POST /transactions`
  ```json
  {
    "userId": "user-123",
    "amount": 199.90,
    "currency": "BRL",
    "description": "Compra de produto X"
  }
  ```
- `GET /transactions`
- `GET /transactions/:id`

### Notification Service (http://localhost:3001)

- `GET /health`
- `GET /notifications` — histórico em memória das notificações enviadas
- `POST /notifications` — dispara uma notificação manualmente

## Exemplo

```bash
curl -X POST http://localhost:3000/transactions \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-123","amount":199.90,"currency":"BRL","description":"Pedido #1"}'
```

Em alguns segundos, consulte:

```bash
curl http://localhost:3001/notifications
```

Você verá duas entradas: `TRANSACTION_RECEIVED` e depois `TRANSACTION_CONFIRMED`.

## Estrutura

```
aplicacao-de-pagamento/
├── docker-compose.yml
├── init-db.sql
├── payment-service/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── config/
│       ├── controllers/
│       ├── db/
│       ├── messaging/
│       ├── models/
│       ├── routes/
│       └── services/
└── notification-service/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── server.js
        ├── config/
        ├── controllers/
        ├── messaging/
        ├── routes/
        └── services/
```

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | 3000/3001 | Porta HTTP |
| `DATABASE_URL` | `postgres://payment:payment@postgres:5432/payment_db` | Conexão Postgres |
| `RABBITMQ_URL` | `amqp://guest:guest@rabbitmq:5672` | Conexão RabbitMQ |
| `NOTIFICATION_QUEUE` | `notification.queue` | Nome da fila |
| `CONFIRMATION_DELAY_MS` | `2000` | Atraso simulado para confirmar a transação |
