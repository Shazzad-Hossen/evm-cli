require('dotenv').config();
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Simple helper to overwrite relevant keys without disturbing others
const upsertEnvValue = (lines, key, value) => {
  const idx = lines.findIndex((line) => line.startsWith(`${key}=`));
  const entry = `${key}=${value}`;
  if (idx === -1) {
    lines.push(entry);
    return;
  }
  lines[idx] = entry;
};

const main = () => {
  const wallet = ethers.Wallet.createRandom();

  console.log('New wallet generated');
  console.log('Address:', wallet.address);
  console.log('Private Key:', wallet.privateKey);

  if (wallet.mnemonic) {
    console.log('Mnemonic:', wallet.mnemonic.phrase);
  }

  const envPath = path.join(__dirname, '.env');
  const existing = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const lines = existing
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  upsertEnvValue(lines, 'WALLET_ADDRESS', wallet.address);
  upsertEnvValue(lines, 'WALLET_PRIVATE_KEY', wallet.privateKey);

  if (wallet.mnemonic) {
    upsertEnvValue(lines, 'WALLET_MNEMONIC', wallet.mnemonic.phrase);
  }

  fs.writeFileSync(envPath, `${lines.join('\n')}\n`);
  console.log('Wallet credentials stored to .env');
};

main();
