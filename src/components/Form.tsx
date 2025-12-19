"use client";

import { InputForm } from "@/components/ui/InputField";
import { useState, useMemo } from "react";
import { chainsToTSender, tsenderAbi, erc20Abi } from "@/constants";
import { useChainId, useConfig, useAccount, useWriteContract } from "wagmi";
import { readContract, waitForTransactionReceipt } from "@wagmi/core";
import { calculateTotal } from "@/utils/calculateTotal/calculateTotal";
import { parseUnits } from "viem";

export default function AirdropForm() {
  const [tokenAddress, setTokenAddress] = useState("");
  const [recipients, setRecipients] = useState("");
  const [amount, setAmount] = useState("");

  const chainId = useChainId();
  const config = useConfig();
  const { address } = useAccount();
  const { writeContractAsync, isPending } = useWriteContract();

  const TOKEN_DECIMALS = 18;

  const total = useMemo(() => {
    const sum = calculateTotal(amount);
    return parseUnits(sum.toString(), TOKEN_DECIMALS);
  }, [amount]);

  async function getApprovedAmount(
    tSenderAddress: `0x${string}`
  ): Promise<bigint> {
    const allowance = await readContract(config, {
      abi: erc20Abi,
      address: tokenAddress as `0x${string}`,
      functionName: "allowance",
      args: [address!, tSenderAddress],
    });

    return allowance as bigint;
  }

  async function handleSubmit() {
    if (!address) {
      alert("Connect wallet first");
      return;
    }

    if (!tokenAddress || !recipients || !amount) {
      alert("All fields are required");
      return;
    }

    const tSenderAddress = chainsToTSender[chainId]?.tsender as `0x${string}`;

    if (!tSenderAddress) {
      alert("Unsupported network");
      return;
    }

    const parsedRecipients = recipients
      .split(/[,\n]+/)
      .map((addr) => addr.trim())
      .filter(Boolean) as `0x${string}`[];

    const parsedAmounts = amount
      .split(/[,\n]+/)
      .map((amt) => parseUnits(amt.trim(), TOKEN_DECIMALS));

    if (parsedRecipients.length !== parsedAmounts.length) {
      alert("Recipients and amounts length mismatch");
      return;
    }

    const approvedAmount = await getApprovedAmount(tSenderAddress);

    if (approvedAmount < total) {
      const approvalHash = await writeContractAsync({
        abi: erc20Abi,
        address: tokenAddress as `0x${string}`,
        functionName: "approve",
        args: [tSenderAddress, total],
      });

      await waitForTransactionReceipt(config, {
        hash: approvalHash,
      });
    }

    await writeContractAsync({
      abi: tsenderAbi,
      address: tSenderAddress,
      functionName: "airdropERC20",
      args: [
        tokenAddress as `0x${string}`,
        parsedRecipients,
        parsedAmounts,
        total,
      ],
    });
  }

  return (
    <div>
      <InputForm
        label="Token Address"
        placeholder="0x..."
        value={tokenAddress}
        onChange={(e) => setTokenAddress(e.target.value)}
      />

      <InputForm
        label="Recipients"
        placeholder="0xabc..., 0xdef..."
        value={recipients}
        onChange={(e) => setRecipients(e.target.value)}
        large
      />

      <InputForm
        label="Amounts"
        placeholder="100, 32, 84"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        large
      />

      <button
        disabled={isPending}
        onClick={handleSubmit}
        className="
          px-6 py-3 rounded-xl
          bg-gradient-to-r from-purple-600 to-indigo-600
          text-white font-semibold
          shadow-lg
          hover:from-purple-700 hover:to-indigo-700
          active:scale-95
          transition-all
        "
      >
        {isPending ? "Processing..." : "Send Tokens"}
      </button>
    </div>
  );
}

