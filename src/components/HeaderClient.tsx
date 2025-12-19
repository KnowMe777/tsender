"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function HeaderClient() {
  return (
    <header className="p-4 flex justify-end">
      <ConnectButton />
    </header>
  );
}
