const amqp = require('amqplib');

async function sendTasksToDLQ() {
  const connection = await amqp.connect('amqp://admin:admin123@localhost:5672');
  const channel = await connection.createChannel();
  
  const queue = 'tasks_with_dlq';
  await channel.assertQueue(queue, {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': '',
      'x-dead-letter-routing-key': 'failed_tasks'
    }
  });
  
  for (let i = 1; i <= 9; i++) {
    const task = { taskId: i, data: `Task ${i}` };
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(task)), {
      persistent: true
    });
    console.log(`[Producer] Sent task ${i}`);
  }
  
  setTimeout(() => {
    connection.close();
    process.exit(0);
  }, 500);
}

sendTasksToDLQ().catch((error) => {
  console.error(error);
});