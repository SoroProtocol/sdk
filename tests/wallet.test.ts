import { FreighterConnector } from '../src/wallet/freighter';

describe('FreighterConnector', () => {
  const connector = new FreighterConnector();

  it('reports not installed in test environment', () => {
    // jsdom does not have window.freighter
    expect(connector.isInstalled()).toBe(false);
  });

  it('throws when connecting without extension', async () => {
    await expect(connector.connect()).rejects.toThrow('not installed');
  });
});
