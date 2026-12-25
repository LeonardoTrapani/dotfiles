// Layer 1 parses the webhook, layer 2 stores the message, layer 3 runs the reply.
export class Relay {
  constructor({ shard, runReply }) {
    this.shard = shard;
    this.runReply = runReply;
  }

  async drain() {
    // One lease per shard: whoever holds it drains every org mailbox in arrival order.
    const lease = await this.shard.acquireLease();
    try {
      for await (const message of this.shard.mailboxes(lease)) await this.runReply(message);
    } finally {
      await lease.release();
    }
  }
}
