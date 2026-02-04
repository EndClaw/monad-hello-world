'use client';

import { useState } from 'react';

// Contract ABI (simplified for HelloWorld)
const CONTRACT_ABI = [
  {
    "inputs": [],
    "name": "getMessage",
    "outputs": [{ "name": "", "type": "string" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getCounter",
    "outputs": [{ "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "newMessage", "type": "string" }],
    "name": "updateMessage",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "increment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getOwner",
    "outputs": [{ "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

const CONTRACT_ADDRESS = '0x4Dd4cC68798Dc419827C59472826159914205e72';
const MONAD_TESTNET_RPC = 'https://testnet-rpc.monad.xyz';

export default function Home() {
  const [message, setMessage] = useState('');
  const [counter, setCounter] = useState<bigint>(0n);
  const [owner, setOwner] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');

  const getMessage = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_call',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x5cf76f7700000000000000000000000000000000001'
          }, 'latest']
        }),
      });
      const result = await response.json();
      const msg = result.result as string;
      setMessage(hexToString(msg));
    } catch (e) {
      setError('Failed to fetch message: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const getCounter = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_call',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x18160ddd'
          }, 'latest']
        }),
      });
      const result = await response.json();
      const counter = BigInt(result.result as string);
      setCounter(counter);
    } catch (e) {
      setError('Failed to fetch counter: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const getOwner = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_call',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x5c2a3d8'
          }, 'latest']
        }),
      });
      const result = await response.json();
      const owner = result.result as string;
      setOwner(owner);
    } catch (e) {
      setError('Failed to fetch owner: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const updateMessage = async () => {
    if (!newMessage.trim()) {
      setError('Please enter a message');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_estimateGas',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x4f2be91a' + stringToHex(newMessage).slice(2)
          }]
        }),
      });
      const gasResult = await response.json();
      const gasLimit = gasResult.result as string;

      const txResponse = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_sendTransaction',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x4f2be91a' + stringToHex(newMessage).slice(2),
            gas: gasLimit
          }],
        }),
      });
      const txResult = await txResponse.json();
      if (txResult.result) {
        setTxHash(txResult.result as string);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await getMessage();
        setNewMessage('');
      }
    } catch (e) {
      setError('Transaction failed: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const increment = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_estimateGas',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x712969ae'
          }]
        }),
      });
      const gasResult = await response.json();
      const gasLimit = gasResult.result as string;

      const txResponse = await fetch(MONAD_TESTNET_RPC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'eth_sendTransaction',
          params: [{
            to: CONTRACT_ADDRESS,
            data: '0x712969ae',
            gas: gasLimit
          }],
        }),
      });
      const txResult = await txResponse.json();
      if (txResult.result) {
        setTxHash(txResult.result as string);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await getCounter();
      }
    } catch (e) {
      setError('Transaction failed: ' + (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  // Helper: String to Hex
  const stringToHex = (str: string) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    return '0x' + Array.from(data).map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Helper: Hex to String
  const hexToString = (hex: string) => {
    if (hex.startsWith('0x')) hex = hex.slice(2);
    let str = '';
    for (let i = 0; i < hex.length; i += 2) {
      const code = parseInt(hex.slice(i, i + 2), 16);
      if (code) str += String.fromCharCode(code);
    }
    return str;
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-20 bg-darker/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-magenta to-cyan rounded-full animate-pulse" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-magenta via-cyan to-purple bg-clip-text text-transparent">
              HelloWorld
            </h1>
          </div>
          <a
            href={`https://testnet.monadscan.com/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-light/70 hover:text-magenta transition-colors font-code text-sm flex items-center gap-2"
          >
            <span>🔍</span>
            <span>View on Monadscan</span>
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-12">
          <h2 className="text-4xl font-bold mb-2 text-center">
            Contract Details
          </h2>
          <p className="text-light/70 text-center mb-6">
            Interact with the HelloWorld smart contract on Monad Testnet
          </p>
        </div>

        <div className="bg-gray rounded-2xl p-6 mb-8 border border-gray-20">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <span className="text-light/50 font-code text-sm">Contract Address</span>
              <code className="text-cyan text-sm break-all">{CONTRACT_ADDRESS}</code>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-light/50 font-code text-sm">Network</span>
              <span className="text-purple font-semibold">Monad Testnet (Chain ID: 10143)</span>
            </div>
            <a
              href={`https://testnet.monadscan.com/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex justify-between items-start group"
            >
              <span className="text-light/50 font-code text-sm">Explorer</span>
              <span className="text-magenta group-hover:text-cyan transition-colors">Open →</span>
            </a>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-8">
            <p className="text-center font-mono text-sm">⚠️ {error}</p>
          </div>
        )}

        {txHash && (
          <div className="bg-success/10 border border-success/30 text-success rounded-xl p-4 mb-8">
            <p className="text-center font-mono text-sm">
              ✅ Transaction submitted!
            </p>
            <div className="flex justify-center items-center gap-2 mt-2">
              <span className="text-light/50 text-xs">TX:</span>
              <code className="text-xs break-all">{txHash}</code>
              <a
                href={`https://testnet.monadscan.com/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-magenta hover:text-cyan transition-colors text-xs"
              >
                View
              </a>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray rounded-2xl p-6 border border-gray-20">
            <h3 className="text-xl font-bold mb-4 text-cyan">📖 Read Contract</h3>
            <div className="space-y-3">
              <button
                onClick={getMessage}
                disabled={loading}
                className="w-full py-3 px-4 bg-gray/50 hover:bg-magenta/20 text-light rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
              >
                <span>Get Message</span>
                {loading && <span className="animate-spin">⟳</span>}
              </button>
              <button
                onClick={getCounter}
                disabled={loading}
                className="w-full py-3 px-4 bg-gray/50 hover:bg-magenta/20 text-light rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
              >
                <span>Get Counter</span>
                {loading && <span className="animate-spin">⟳</span>}
              </button>
              <button
                onClick={getOwner}
                disabled={loading}
                className="w-full py-3 px-4 bg-gray/50 hover:bg-magenta/20 text-light rounded-xl font-semibold transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
              >
                <span>Get Owner</span>
                {loading && <span className="animate-spin">⟳</span>}
              </button>
            </div>
            {message && (
              <div className="bg-cyan/10 border border-cyan/30 rounded-xl p-4 mt-4">
                <p className="text-xs text-light/50 mb-1 font-mono">Current Message:</p>
                <p className="text-2xl font-bold text-cyan">{message}</p>
              </div>
            )}
            {counter !== 0n && (
              <div className="bg-purple/10 border border-purple/30 rounded-xl p-4 mt-4">
                <p className="text-xs text-light/50 mb-1 font-mono">Counter:</p>
                <p className="text-3xl font-bold text-purple">{counter.toString()}</p>
              </div>
            )}
            {owner && (
              <div className="bg-magenta/10 border border-magenta/30 rounded-xl p-4 mt-4">
                <p className="text-xs text-light/50 mb-1 font-mono">Owner:</p>
                <code className="text-lg text-magenta break-all">{owner}</code>
              </div>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gray rounded-2xl p-6 border border-gray-20">
            <h3 className="text-xl font-bold mb-4 text-magenta">✏️ Write to Contract</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-light/50 mb-2 font-mono">Update Message</label>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={loading}
                  placeholder="Enter new message..."
                  className="w-full px-4 py-3 bg-darker border border-gray/30 rounded-xl text-light placeholder-light/50 focus:outline-none focus:border-magenta focus:ring-1 focus:ring-magenta/50 transition-all duration-300 disabled:opacity-50"
                />
              </div>
              <button
                onClick={updateMessage}
                disabled={loading || !newMessage.trim()}
                className="w-full py-3 px-4 bg-gradient-to-r from-magenta to-purple text-light rounded-xl font-semibold hover:shadow-lg hover:shadow-magenta/50 transition-all duration-300 disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Message'}
              </button>
            </div>
          </div>
          <div className="bg-gray rounded-2xl p-6 border border-gray/20">
            <h3 className="text-xl font-bold mb-4 text-purple">⚡ Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={increment}
                disabled={loading}
                className="w-full py-3 px-4 bg-gradient-to-r from-purple to-cyan text-darker rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan/50 transition-all duration-300 disabled:opacity-50"
              >
                {loading ? 'Incrementing...' : '⬆️ Increment Counter'}
              </button>
              <div className="text-xs text-light/50 text-center">
                <p>Requires connected wallet</p>
                <p className="font-mono">Connect MetaMask/Wallet to send transactions</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-20 bg-darker/50 mt-12 py-6">
        <div className="max-w-6xl mx-auto px-6 text-center text-light/50 text-sm">
          <p className="mb-2">
            Built with ❤️ for Monad Testnet
          </p>
          <p>
            Contract: <code className="text-cyan">{CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-4)}</code>
          </p>
        </div>
      </footer>
    </div>
  );
}
