import { scryptSync, randomBytes, timingSafeEqual } from 'crypto';
import fs from 'fs';
import path from 'path';

const CLIENTS_AUTH_FILE = path.join(process.cwd(), 'src/lib/data/clients-auth.json');

export interface ClientAccount {
  email: string;
  name: string;
  mobile: string;
  website: string;
  cms: string;
  plan: string;
  passwordHash: string;
  paymentStatus: 'unpaid' | 'paid';
  createdAt: Date;
}

function readClients(): ClientAccount[] {
  if (!fs.existsSync(CLIENTS_AUTH_FILE)) {
    return [];
  }
  const data = fs.readFileSync(CLIENTS_AUTH_FILE, 'utf8');
  return JSON.parse(data, (key, value) => (key === 'createdAt' ? new Date(value) : value));
}

function writeClients(clients: ClientAccount[]): void {
  const dir = path.dirname(CLIENTS_AUTH_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CLIENTS_AUTH_FILE, JSON.stringify(clients, null, 2));
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(storedHash: string, password: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const derivedHash = scryptSync(password, salt, 64);
  return timingSafeEqual(Buffer.from(hash, 'hex'), derivedHash);
}

export function findClientByEmail(email: string): ClientAccount | undefined {
  const clients = readClients();
  return clients.find((client) => client.email.toLowerCase() === email.toLowerCase());
}

export function createClientAccount(
  data: Omit<ClientAccount, 'passwordHash' | 'paymentStatus' | 'createdAt'> & { password: string }
): void {
  const clients = readClients();
  if (findClientByEmail(data.email)) {
    throw new Error('Client with this email already exists');
  }
  const passwordHash = hashPassword(data.password);
  const client: ClientAccount = {
    ...data,
    email: data.email.toLowerCase(),
    passwordHash,
    paymentStatus: 'unpaid',
    createdAt: new Date(),
  };
  clients.push(client);
  writeClients(clients);
}

export function verifyClientLogin(email: string, password: string): boolean {
  const client = findClientByEmail(email);
  if (!client) {
    return false;
  }
  return verifyPassword(client.passwordHash, password);
}

export function markClientPaid(email: string, plan: string): void {
  const clients = readClients();
  const client = clients.find((c) => c.email.toLowerCase() === email.toLowerCase());
  if (client) {
    client.paymentStatus = 'paid';
    client.plan = plan;
    writeClients(clients);
  }
}

export function updateClientPassword(email: string, newPassword: string): boolean {
  const clients = readClients();
  const client = clients.find((c) => c.email.toLowerCase() === email.toLowerCase());
  if (!client) return false;
  client.passwordHash = hashPassword(newPassword);
  writeClients(clients);
  return true;
}
