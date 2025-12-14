require('dotenv').config();
const SENDER_PK = process.env.WALLET_PRIVATE_KEY;
const GAS_WALLET_PK = process.env.GAS_WALLET_PRIVATE_KEY;
const RECEIVER_WALLET_ADDRESS = process.env.ADMIN_WALLET_ADDRESS;
const USDT_CONTRACT_ADDRESS = process.env.USDT_CONTRACT_ADDRESS;
const { JsonRpcProvider, parseUnits, formatEther } = require('ethers');
const USDT_ABI = require('./abis/USDT.json');
const { Wallet } = require('ethers');
const { Contract } = require('ethers');
const decimals = 6;

const main = async () => {

    const amountToSend = '10'

    const provider = new JsonRpcProvider(process.env.HTTPS_RPC_URL);

    const senderWallet = new Wallet(SENDER_PK, provider);
    const gasWallet = new Wallet(GAS_WALLET_PK, provider);

    const usdtContract = new Contract(USDT_CONTRACT_ADDRESS, USDT_ABI, senderWallet);

    const txRequest = await usdtContract.transfer.populateTransaction(RECEIVER_WALLET_ADDRESS, parseUnits(amountToSend, decimals));
    const gasLimit = await provider.estimateGas({ ...txRequest, from: senderWallet.address });
    const feeData = await provider.getFeeData();
    const totalFee = gasLimit * feeData.gasPrice;

    console.log("Estimated gasLimit:", gasLimit.toString());
    console.log("Gas price:", feeData.gasPrice.toString());
    console.log("Total ETH fee:", formatEther(totalFee));

     const fundTx = await gasWallet.sendTransaction({ to: senderWallet.address, value: totalFee });
     await fundTx.wait();
     console.log(fundTx)
     console.log("Gas funded to sender");

    const usdtTx = await usdtContract.transfer( RECEIVER_WALLET_ADDRESS,parseUnits(amountToSend, decimals),{ gasLimit,   gasPrice: feeData.gasPrice } );
    await usdtTx.wait();
    console.log("USDT transferred:", usdtTx.hash);






}


main();