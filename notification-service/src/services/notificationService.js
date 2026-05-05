const history = [];

function buildMessage(event, payload) {
  switch (event) {
    case 'TRANSACTION_RECEIVED':
      return `Olá usuário ${payload.userId}, recebemos sua solicitação de transação ${payload.transactionId} no valor de ${payload.amount} ${payload.currency}. Estamos processando.`;
    case 'TRANSACTION_CONFIRMED':
      return `Olá usuário ${payload.userId}, sua transação ${payload.transactionId} no valor de ${payload.amount} ${payload.currency} foi confirmada com sucesso!`;
    default:
      return `Evento desconhecido recebido: ${event}`;
  }
}

function notify(payload) {
  const event = payload.event || 'UNKNOWN';
  const message = buildMessage(event, payload);
  const record = {
    event,
    transactionId: payload.transactionId,
    userId: payload.userId,
    message,
    receivedAt: new Date().toISOString(),
  };

  console.log(`[notification] ${message}`);
  history.push(record);
  if (history.length > 200) history.shift();

  return record;
}

function listHistory() {
  return history.slice().reverse();
}

module.exports = { notify, listHistory };
