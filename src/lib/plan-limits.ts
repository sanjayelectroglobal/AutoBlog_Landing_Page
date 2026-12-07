import fs from 'fs';
import path from 'path';

const USAGE_STORE_PATH = path.join(process.cwd(), 'src/lib/data/usage-store.json');

interface UsageStore {
  [email: string]: {
    [month: string]: number;
  };
}

export const PLAN_CONFIG = {
  starter: { maxBlogs: 5, maxCms: 1, customApi: false },
  growth: { maxBlogs: 30, maxCms: 999, customApi: false },
  scale: { maxBlogs: 60, maxCms: 999, customApi: true },
};

const readUsageStore = (): UsageStore => {
  try {
    const data = fs.readFileSync(USAGE_STORE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {};
  }
};

const writeUsageStore = (store: UsageStore): void => {
  const dir = path.dirname(USAGE_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(USAGE_STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
};

const getCurrentMonth = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export const getClientUsage = (email: string, plan: keyof typeof PLAN_CONFIG): number => {
  const store = readUsageStore();
  const month = getCurrentMonth();
  const key = email.toLowerCase();
  return store[key]?.[month] || 0;
};

export const consumeBlogQuota = (email: string, plan: keyof typeof PLAN_CONFIG): boolean => {
  const store = readUsageStore();
  const month = getCurrentMonth();
  const key = email.toLowerCase();
  const currentUsage = store[key]?.[month] || 0;
  const maxBlogs = PLAN_CONFIG[plan].maxBlogs;

  if (currentUsage >= maxBlogs) {
    return false;
  }

  if (!store[key]) {
    store[key] = {};
  }

  store[key][month] = currentUsage + 1;
  writeUsageStore(store);
  return true;
};
