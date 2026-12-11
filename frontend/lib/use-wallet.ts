"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Minimal Solana wallet connect via the injected Phantom provider — no npm
 * dependency, no SSR pitfalls. Enough for read-only portfolio use (we only need
 * the public key). Upgrade path: @solana/wallet-adapter for a multi-wallet modal.
 */
interface PhantomProvider {
  isPhantom?: boolean;
  publicKey?: { toString(): string } | null;
  connect(opts?: { onlyIfTrusted?: boolean }): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  signAndSendTransaction(transaction: unknown): Promise<{ signature: string }>;
  on(event: string, handler: () => void): void;
  removeListener?(event: string, handler: () => void): void;
}

function getProvider(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    phantom?: { solana?: PhantomProvider };
    solana?: PhantomProvider;
  };
  const p = w.phantom?.solana ?? w.solana;
  return p?.isPhantom ? p : null;
}

export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);
  const [installed, setInstalled] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const p = getProvider();
    if (!p) {
      // Deferred so it isn't a synchronous setState in the effect; also keeps
      // the server/first-client render in agreement (installed defaults true).
      queueMicrotask(() => setInstalled(false));
      return;
    }
    // Reconnect silently if the site is already trusted.
    void p
      .connect({ onlyIfTrusted: true })
      .then((r) => setAddress(r.publicKey.toString()))
      .catch(() => undefined);
    const onConnect = () => {
      const pk = p.publicKey;
      if (pk) setAddress(pk.toString());
    };
    const onDisconnect = () => setAddress(null);
    p.on("connect", onConnect);
    p.on("disconnect", onDisconnect);
    return () => {
      p.removeListener?.("connect", onConnect);
      p.removeListener?.("disconnect", onDisconnect);
    };
  }, []);

  const connect = useCallback(async () => {
    const p = getProvider();
    if (!p) {
      setInstalled(false);
      return;
    }
    setConnecting(true);
    try {
      const r = await p.connect();
      setAddress(r.publicKey.toString());
    } catch {
      // user rejected — leave disconnected
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const p = getProvider();
    await p?.disconnect().catch(() => undefined);
    setAddress(null);
  }, []);

  /** Sign + send a transaction object through the wallet; returns the signature. */
  const signAndSend = useCallback(async (transaction: unknown): Promise<string> => {
    const p = getProvider();
    if (!p) throw new Error("No Solana wallet connected");
    const { signature } = await p.signAndSendTransaction(transaction);
    return signature;
  }, []);

  return { address, installed, connecting, connect, disconnect, signAndSend };
}
