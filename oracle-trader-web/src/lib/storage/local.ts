// ============================================================
// LocalStorage 存储实现
// 数据全在浏览器本地 - 零依赖、零成本
// ============================================================

import type { StorageAdapter } from './adapter'
import type { Account, Position, Order, DivinationLog, PnLSnapshot } from '../types'

const KEY_PREFIX = 'oracle-trader:'

const KEYS = {
  accounts: KEY_PREFIX + 'accounts',
  positions: (aid: string) => `${KEY_PREFIX}positions:${aid}`,
  orders: (aid: string) => `${KEY_PREFIX}orders:${aid}`,
  divinations: (aid: string) => `${KEY_PREFIX}divinations:${aid}`,
  pnl: (aid: string) => `${KEY_PREFIX}pnl:${aid}`,
}

function read<T>(key: string, defaultValue: T): T {
  if (typeof localStorage === 'undefined') return defaultValue
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : defaultValue
  } catch { return defaultValue }
}

function write<T>(key: string, value: T): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

export class LocalStorageAdapter implements StorageAdapter {
  // Account
  async listAccounts(): Promise<Account[]> {
    return read<Account[]>(KEYS.accounts, [])
  }

  async getAccount(id: string): Promise<Account | null> {
    const list = await this.listAccounts()
    return list.find(a => a.id === id) || null
  }

  async saveAccount(account: Account): Promise<void> {
    const list = await this.listAccounts()
    const idx = list.findIndex(a => a.id === account.id)
    if (idx >= 0) list[idx] = account
    else list.unshift(account)
    write(KEYS.accounts, list)
  }

  async deleteAccount(id: string): Promise<void> {
    const list = await this.listAccounts()
    write(KEYS.accounts, list.filter(a => a.id !== id))
    // 同时清理关联数据
    localStorage.removeItem(KEYS.positions(id))
    localStorage.removeItem(KEYS.orders(id))
    localStorage.removeItem(KEYS.divinations(id))
    localStorage.removeItem(KEYS.pnl(id))
  }

  // Position
  async getPositions(accountId: string): Promise<Position[]> {
    return read<Position[]>(KEYS.positions(accountId), [])
  }

  async upsertPosition(position: Position): Promise<void> {
    const list = await this.getPositions(position.account_id)
    const idx = list.findIndex(p => p.symbol === position.symbol)
    if (idx >= 0) list[idx] = position
    else list.push(position)
    write(KEYS.positions(position.account_id), list)
  }

  async deletePosition(accountId: string, symbol: string): Promise<void> {
    const list = await this.getPositions(accountId)
    write(KEYS.positions(accountId), list.filter(p => p.symbol !== symbol))
  }

  // Order
  async getOrders(accountId: string, limit = 100): Promise<Order[]> {
    const list = read<Order[]>(KEYS.orders(accountId), [])
    return list.slice(0, limit)
  }

  async saveOrder(order: Order): Promise<void> {
    const list = read<Order[]>(KEYS.orders(order.account_id), [])
    list.unshift(order)
    // 限制最多保留 500 条
    if (list.length > 500) list.length = 500
    write(KEYS.orders(order.account_id), list)
  }

  // Divination
  async getDivinations(accountId: string, limit = 50): Promise<DivinationLog[]> {
    const list = read<DivinationLog[]>(KEYS.divinations(accountId), [])
    return list.slice(0, limit)
  }

  async saveDivination(log: DivinationLog): Promise<void> {
    const list = read<DivinationLog[]>(KEYS.divinations(log.account_id), [])
    list.unshift(log)
    if (list.length > 500) list.length = 500
    write(KEYS.divinations(log.account_id), list)
  }

  // PnL
  async getPnLHistory(accountId: string, limit = 200): Promise<PnLSnapshot[]> {
    const list = read<PnLSnapshot[]>(KEYS.pnl(accountId), [])
    return list.slice(-limit)
  }

  async savePnLSnapshot(snap: PnLSnapshot): Promise<void> {
    const list = read<PnLSnapshot[]>(KEYS.pnl(snap.account_id), [])
    list.push(snap)
    if (list.length > 1000) list.shift()
    write(KEYS.pnl(snap.account_id), list)
  }
}

// 单例
export const storage = new LocalStorageAdapter()

// 便捷的本地偏好存储
export const prefs = {
  getCurrentAccountId(): string | null {
    if (typeof localStorage === 'undefined') return null
    return localStorage.getItem(KEY_PREFIX + 'current_account')
  },
  setCurrentAccountId(id: string): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(KEY_PREFIX + 'current_account', id)
  },
  getBirthInfo(): any {
    if (typeof localStorage === 'undefined') return null
    const s = localStorage.getItem(KEY_PREFIX + 'birth_info')
    return s ? JSON.parse(s) : null
  },
  setBirthInfo(info: any): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(KEY_PREFIX + 'birth_info', JSON.stringify(info))
  },
}
