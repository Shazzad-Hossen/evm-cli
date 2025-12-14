require('dotenv').config();
const { ethers } = require('ethers');
const USDT_ABI = require('./abis/USDT.json');

const findArg = (label) => {
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith(`${label}:`)) {
      return arg.slice(label.length + 1);
    }
    if (arg.startsWith(`--${label}:`)) {
      return arg.slice(label.length + 3);
    }
  }
  return '';
};

const providerUrl = process.env.HTTPS_RPC_URL || 'http://127.0.0.1:8545';
const tokenAddress = process.env.USDT_CONTRACT_ADDRESS;
const senderKey = process.env.WALLET_PRIVATE_KEY;

if (!tokenAddress) {
  console.error('Set USDT_CONTRACT_ADDRESS in env');
  process.exit(1);
}

const toAddress = findArg('wallet') || process.env.WALLET_ADDRESS;
if (!toAddress) {
  console.error('Provide recipient via wallet:<address> or WALLET_ADDRESS in env');
  process.exit(1);
}

const amountArg = findArg('amount') || '100';

const provider = new ethers.JsonRpcProvider(providerUrl);

const main = async () => {
  const code = await provider.getCode(tokenAddress);
  if (!code || code === '0x') {
    throw new Error('Token contract not found on current network');
  }

  const fromOverride = findArg('from') || process.env.SENDER_ADDRESS;

  let signer;
  let senderAddress;

  if (fromOverride) {
    senderAddress = fromOverride;
    signer = await provider.getSigner(senderAddress);
  } else if (senderKey) {
    signer = new ethers.Wallet(senderKey, provider);
    senderAddress = signer.address;
  } else {
    senderAddress = '0x686076D8581CFd6B698F2B16253A612067855e41';
    signer = await provider.getSigner(senderAddress);
  }

  const tokenContract = new ethers.Contract(tokenAddress, USDT_ABI, signer);
  const decimals = await tokenContract.decimals();
  const balance = await tokenContract.balanceOf(senderAddress);
  console.log('Sender USDT Balance:', ethers.formatUnits(balance, decimals));

  console.log(`Sending ${amountArg} USDT...`);
  const tx = await tokenContract.transfer(toAddress, ethers.parseUnits(amountArg, decimals));
  console.log('TX Hash:', tx.hash);

  await tx.wait();
  console.log('Transfer Confirmed!');
};

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
