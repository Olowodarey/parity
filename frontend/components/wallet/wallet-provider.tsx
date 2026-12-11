"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/**
 * One shared Solana wallet connection for the whole app, via the injected
 * Phantom provider (no npm dependency, no SSR pitfalls). Mounted once in the
 * root layout so connecting in the navbar is seen everywhere (portfolio, buy).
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

interface WalletState {
  address: string | null;
  installed: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signAndSend: (transaction: unknown) => Promise<string>;
}

const WalletContext = createContext<WalletState | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [installed, setInstalled] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const p = getProvider();
    if (!p) {
      queueMicrotask(() => setInstalled(false));
      return;
    }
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
      // user rejected
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    const p = getProvider();
    await p?.disconnect().catch(() => undefined);
    setAddress(null);
  }, []);

  const signAndSend = useCallback(async (transaction: unknown): Promise<string> => {
    const p = getProvider();
    if (!p) throw new Error("No Solana wallet connected");
    const { signature } = await p.signAndSendTransaction(transaction);
    return signature;
  }, []);

  return (
    <WalletContext.Provider
      value={{ address, installed, connecting, connect, disconnect, signAndSend }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletState {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within <WalletProvider>");
  return ctx;
}
