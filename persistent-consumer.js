const amqp = require('amqplib');

async function consumePersistentMessages() {
  const connection = await amqp.connect('amqp://admin:admin123@localhost:5672');
  const channel = await connection.createChannel();
  
  const queue = 'persistent_queue';
  await channel.assertQueue(queue, { durable: true });
  
  console.log('[Consumer] Waiting for persistent messages...');
  
  channel.consume(queue, (msg) => {
    const message = JSON.parse(msg.content.toString());
    console.log(`[Consumer] Received: ${JSON.stringify(message)}`);
    channel.ack(msg);
  });
}

consumePersistentMessages().catch((error) => {
  console.error(error);
});