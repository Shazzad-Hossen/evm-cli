require('dotenv').config();
const { JsonRpcProvider, formatEther } = require('ethers');
const { ethers } = require('ethers');
const abi = require('./abis/USDT.json');
const { Contract } = require('ethers');

const findArg = (label) => {
  const prefix = `--${label}:`;
  const raw = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return raw ? raw.slice(prefix.length) : '';
};



const main = async () => {

 const address = findArg('wallet')
if (!address) {
  console.error('Provide wallet via --wallet:<address> or WALLET_ADDRESS in env');
  process.exit(1);
}


const provider = new JsonRpcProvider(process.env.HTTPS_RPC_URL);
const tokenAddress = process.env.USDT_CONTRACT_ADDRESS;
const nativeBalance = await provider.getBalance(address);
 const tokenContract = new Contract(tokenAddress, abi, provider);
 const tokenBalance = await tokenContract.balanceOf(address);


console.table([{Name: 'ETHEREUM', Balance: formatEther(nativeBalance), Unit: 'ETH'}, {Name: 'USDT', Balance: ethers.formatUnits(tokenBalance, 6), Unit: 'USDT'}]);




};

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
