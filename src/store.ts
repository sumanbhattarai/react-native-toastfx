import type { ToastPayload } from './types';

export type ToastEvent =
  { kind: 'show'; toast: ToastPayload } | { kind: 'dismiss'; id?: string };

type Host = (event: ToastEvent) => void;

const MAX_PENDING = 10;

const hosts: Host[] = [];
let pending: ToastPayload[] = [];

// The newest <Toast /> wins, so one mounted inside a modal takes over from the
// one at the app root, which the modal covers.
const getActiveHost = (): Host | undefined => hosts[hosts.length - 1];

export const registerHost = (host: Host): (() => void) => {
  hosts.push(host);
  const queued = pending;
  pending = [];
  queued.forEach((toast) => host({ kind: 'show', toast }));

  return () => {
    hosts.splice(hosts.indexOf(host), 1);
  };
};

export const show = (toast: ToastPayload): void => {
  const active = getActiveHost();
  if (!active) {
    pending = [...pending.filter(({ id }) => id !== toast.id), toast].slice(
      -MAX_PENDING
    );
    return;
  }
  // a loading toast may still be open in another host when its result lands here
  hosts.forEach((host) => {
    if (host !== active) host({ kind: 'dismiss', id: toast.id });
  });
  active({ kind: 'show', toast });
};

export const dismiss = (id?: string): void => {
  pending = id === undefined ? [] : pending.filter((toast) => toast.id !== id);
  hosts.forEach((host) => host({ kind: 'dismiss', id }));
};
