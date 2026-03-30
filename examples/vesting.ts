import { SoroProtocolClient } from '../src';

/**
 * Example: create a 12-month vesting schedule with 3-month cliff.
 */
async function main() {
  const client = new SoroProtocolClient({
    network:    'TESTNET',
    contractId: 'CABC1234567890123456789012345678901234567890123456789012',
  });

  const walletInfo = await client.wallet.connect();
  const now = Math.floor(Date.now() / 1000);

  const oneMonth    = 30 * 24 * 60 * 60;
  const cliffTime   = now + 3 * oneMonth;
  const endTime     = now + 12 * oneMonth;

  const { scheduleId, tx } = await client.createVesting({
    funder:      walletInfo.address,
    beneficiary: 'GBOB1234567890123456789012345678901234567890123456789012',
    token:       'CABC1234567890123456789012345678901234567890123456789012',
    totalAmount: 120_000_000_000n, // 12,000 XLM
    startTime:   now,
    cliffTime,
    endTime,
  });

  console.log(`Vesting schedule #${scheduleId} created! TX: ${tx.txHash}`);
}

main().catch(console.error);
