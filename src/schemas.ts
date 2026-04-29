import { z } from 'zod';

const stellarAddress = z.string().regex(/^G[A-Z2-7]{55}$/, 'Invalid Stellar address');
const contractId     = z.string().regex(/^C[A-Z2-7]{55}$/, 'Invalid contract ID');
const network        = z.enum(['MAINNET', 'TESTNET', 'FUTURENET']);

export const CreateStreamSchema = z.object({
  sender:        stellarAddress,
  recipient:     stellarAddress,
  token:         contractId,
  ratePerSecond: z.bigint().positive('Rate must be positive'),
  startTime:     z.number().int().positive(),
  stopTime:      z.number().int().positive(),
}).refine(d => d.stopTime > d.startTime, {
  message: 'stopTime must be after startTime',
  path: ['stopTime'],
});

export const CreateVestingSchema = z.object({
  funder:      stellarAddress,
  beneficiary: stellarAddress,
  token:       contractId,
  totalAmount: z.bigint().positive(),
  startTime:   z.number().int().nonnegative(),
  cliffTime:   z.number().int().nonnegative(),
  endTime:     z.number().int().positive(),
}).refine(d => d.cliffTime >= d.startTime, { message: 'cliff must be >= start', path: ['cliffTime'] })
  .refine(d => d.endTime > d.cliffTime,    { message: 'end must be after cliff', path: ['endTime'] });

export const ClientConfigSchema = z.object({
  network:     network.default('TESTNET'),
  contractId:  contractId,
  rpcUrl:      z.string().url().optional(),
  horizonUrl:  z.string().url().optional(),
});

export type ValidatedCreateStream  = z.infer<typeof CreateStreamSchema>;
export type ValidatedCreateVesting = z.infer<typeof CreateVestingSchema>;
