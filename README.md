# @soroprotocol/sdk

TypeScript SDK for interacting with SoroProtocol payment streaming contracts on Stellar.

## Installation

```bash
npm install @soroprotocol/sdk
```

## Quick Start

```ts
import { SoroProtocolClient } from '@soroprotocol/sdk';

const client = new SoroProtocolClient({
  network:    'TESTNET',
  contractId: 'YOUR_CONTRACT_ID',
});

// Connect Freighter wallet
const wallet = await client.wallet.connect();

// Create a stream: 10 XLM/day for 30 days
await client.createStream({
  sender:        wallet.address,
  recipient:     'G...',
  token:         'C...',
  ratePerSecond: 10_000_000n / 86_400n,
  startTime:     Math.floor(Date.now() / 1000),
  stopTime:      Math.floor(Date.now() / 1000) + 30 * 86400,
});
```

## Documentation

Full API reference: [docs/API.md](./docs/API.md)

## License

MIT
