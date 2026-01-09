import { createWalletClient, createPublicClient, http, parseAbi, formatEther } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';
import * as dotenv from 'dotenv';

dotenv.config();

const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY as `0x${string}`;
const FLUSH_INTERVAL_SEC = parseInt(process.env.FLUSH_INTERVAL_SEC || '300'); // Default 5 mins
const AUTO_CLAIM = process.env.AUTO_CLAIM === 'true';
const CLAIM_THRESHOLD = BigInt(process.env.CLAIM_THRESHOLD || '1000'); // Claim if > 1000 AZTEC (example unit, need to check decimals)

// Flush Rewarder Contract
const CONTRACT_ADDRESS = '0x7C9a7130379F1B5dd6e7A53AF84fC0fE32267B65';
const ABI = parseAbi([
  'function flushEntryQueue() external',
  'function claimRewards() external',
  'function rewardsOf(address) view returns (uint256)',
  'function rewardsAvailable() view returns (uint256)'
]);

async function main() {
  if (!RPC_URL || !PRIVATE_KEY) {
    console.error('Error: Missing RPC_URL or PRIVATE_KEY in .env');
    process.exit(1);
  }

  const account = privateKeyToAccount(PRIVATE_KEY);
  
  const client = createWalletClient({
    account,
    chain: mainnet,
    transport: http(RPC_URL)
  });

  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http(RPC_URL)
  });

  console.log(`🤖 Aztec Flush Farmer started for address: ${account.address}`);
  console.log(`Target Contract: ${CONTRACT_ADDRESS}`);
  console.log(`Interval: ${FLUSH_INTERVAL_SEC} seconds`);

  while (true) {
    try {
      console.log('\n--- Checking Status ---');

      // Check Rewards Available in Pool
      const poolRewards = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: 'rewardsAvailable',
      });

      console.log(`Pool Rewards Available: ${poolRewards.toString()} AZTEC units`);

      if (poolRewards === 0n) {
        console.warn('⚠️ No rewards available in pool. Skipping flush.');
      } else {
        // Attempt Flush
        console.log('Trying to flush entry queue...');
        
        // Optional: Simulate first to see if it fails (saves gas if revert)
        try {
          const { request } = await publicClient.simulateContract({
            account,
            address: CONTRACT_ADDRESS,
            abi: ABI,
            functionName: 'flushEntryQueue',
          });
          
          const hash = await client.writeContract(request);
          console.log(`✅ Flush Transaction sent! Hash: ${hash}`);
          
          // Wait for confirmation (optional, but good for logging)
          // await publicClient.waitForTransactionReceipt({ hash });
          // console.log('Transaction confirmed.');

        } catch (e: any) {
          console.log(`ℹ️ Simulation/Flush failed (likely empty queue): ${e.shortMessage || e.message}`);
        }
      }

      // Check My Rewards
      const myRewards = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: ABI,
        functionName: 'rewardsOf',
        args: [account.address]
      });

      console.log(`💰 My Pending Rewards: ${myRewards.toString()}`);

      // Auto Claim
      if (AUTO_CLAIM && myRewards > CLAIM_THRESHOLD) {
        console.log('🎉 Threshold reached. Claiming rewards...');
        try {
          const { request } = await publicClient.simulateContract({
            account,
            address: CONTRACT_ADDRESS,
            abi: ABI,
            functionName: 'claimRewards',
          });
          const hash = await client.writeContract(request);
          console.log(`💸 Claim Transaction sent! Hash: ${hash}`);
        } catch (e: any) {
          console.error(`❌ Claim failed: ${e.message}`);
        }
      }

    } catch (error: any) {
      console.error('Unexpected Error:', error.message);
    }

    console.log(`Sleeping for ${FLUSH_INTERVAL_SEC} seconds...`);
    await new Promise(r => setTimeout(r, FLUSH_INTERVAL_SEC * 1000));
  }
}

main();
