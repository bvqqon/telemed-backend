const { ethers } = require("ethers");

let provider, wallet, contract;
let isBlockchainEnabled = false;

async function initializeBlockchain() {
  try {
    if (!process.env.RPC_URL || !process.env.PRIVATE_KEY || !process.env.CONTRACT_ADDRESS) {
      console.log("⚠️ Blockchain disabled - missing environment variables");
      return;
    }

    provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    const balance = await wallet.provider.getBalance(wallet.address);
    console.log(` Wallet balance: ${ethers.formatEther(balance)} ETH`);

    const abi = [
      "function addLog(bytes32 _dataHash, string calldata _metadata) external returns (uint256)",
      "function getLog(uint256 id) external view returns (address, bytes32, string memory, uint256)",
      "function totalEntries() external view returns (uint256)"
    ];

    contract = new ethers.Contract(
      process.env.CONTRACT_ADDRESS,
      abi,
      wallet
    );

    const totalEntries = await contract.totalEntries();
    console.log(` Current audit entries: ${totalEntries}`);

    isBlockchainEnabled = true;
    console.log(" Blockchain audit service initialized");
  } catch (error) {
    console.error(" Blockchain initialization failed:", error.message);
    isBlockchainEnabled = false;
  }
}

initializeBlockchain();

module.exports = {
  async log(userId, action) {
    const payload = `${userId}:${action}:${Date.now()}`;
    
    if (!isBlockchainEnabled) {
      console.log(`Audit log (mock): ${payload}`);
      return `mock_tx_${Date.now()}`;
    }

    try {
      const hash = ethers.keccak256(ethers.toUtf8Bytes(payload));
      
      console.log(` Sending blockchain transaction for: ${payload}`);
      
      const tx = await contract.addLog(hash, action, {
        gasLimit: 200000
      });
      
      console.log(`⏳ Transaction sent: ${tx.hash}`);
      
      const receipt = await tx.wait();
      console.log(` Transaction confirmed: ${tx.hash} (Block: ${receipt.blockNumber})`);
      
      return tx.hash;
    } catch (error) {
      console.error('❌ Blockchain audit failed:', error.message);
      console.log(` Audit log (fallback): ${payload}`);
      return `fallback_tx_${Date.now()}`;
    }
  },

  async getEntry(id) {
    if (!isBlockchainEnabled) {
      return { error: "Blockchain not available" };
    }

    try {
      const [actor, dataHash, metadata, timestamp] = await contract.getLog(id);
      return {
        id,
        actor,
        dataHash,
        metadata,
        timestamp: Number(timestamp),
        date: new Date(Number(timestamp) * 1000).toISOString()
      };
    } catch (error) {
      console.error(' Failed to get audit entry:', error.message);
      throw error;
    }
  },

  async getTotalEntries() {
    if (!isBlockchainEnabled) {
      return 0;
    }

    try {
      const total = await contract.totalEntries();
      return Number(total);
    } catch (error) {
      console.error(' Failed to get total entries:', error.message);
      return 0;
    }
  }
};