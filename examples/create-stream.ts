import { SoroProtocolClient } from '../src';

/**
 * Example: stream 10 XLM/day from sender to recipient for 30 days.
 */
async function main() {
  const client = new SoroProtocolClient({
    network:    'TESTNET',
    contractId: 'CABC1234567890123456789012345678901234567890123456789012',
  });

  // Connect wallet
  const walletInfo = await client.wallet.connect();
  console.log('Connected:', walletInfo.address);

  const now       = Math.floor(Date.now() / 1000);
  const thirtyDays = 30 * 24 * 60 * 60;

  // 10 XLM/day = 10_000_000 stroops / 86_400 seconds
  const ratePerSecond = 10_000_000n / 86_400n;

  const { streamId, tx } = await client.createStream({
    sender:        walletInfo.address,
    recipient:     'GBOB1234567890123456789012345678901234567890123456789012',
    token:         'CABC1234567890123456789012345678901234567890123456789012',
    ratePerSecond,
    startTime:     now,
    stopTime:      now + thirtyDays,
  });

  console.log(`Stream #${streamId} created! TX: ${tx.txHash}`);

  // Check balance after 1 hour (simulated)
  const balance = await client.getStreamBalance(streamId);
  console.log(`Withdrawable balance: ${balance} stroops`);
}

main().catch(console.error);
