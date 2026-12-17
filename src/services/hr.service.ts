export type EmploymentType = 'FULL_TIME' | 'PART_TIME';
export type SkillTag = '收銀資格' | '生鮮處理' | '熟食烘焙' | '堆高機證照';
export type ShiftSlot = 'EARLY' | 'LATE' | 'PEAK_SUPPORT';
export type DispatchStatus = 'CALLING' | 'ACCEPTED' | 'COMPLETED';
export type CostCenterMode = 'REQUEST_STORE' | 'SUPPORT_STORE';

export interface HrEmployee {
  id: string;
  name: string;
  homeStore: string;
  type: EmploymentType;
  baseSalary: number;
  hourlyRate: number;
  skills: SkillTag[];
  certExpiringSoon?: string;
  scheduledHours: number;
  actualClockHours: number;
  hasClockAnomaly: boolean;
  lateOrAbsenceCount: number;
}

export interface HrShiftAssignment {
  cellKey: string;
  employeeIds: string[];
}

export interface HrSupportRecord {
  id: string;
  requestStore: string;
  supportStore: string;
  employeeId: string;
  reason: string;
  hours: number;
  status: DispatchStatus;
  costCenter: CostCenterMode;
}

export interface HrStoreFinanceSummary {
  storeId: string;
  storeName: string;
  grossProfitRef: number;
  homePayrollTotal: number;
  supportCostShare: number;
  totalHrCost: number;
  estimatedNetProfit: number;
  postedToFinance: boolean;
  lastSyncedAt?: string;
}

export interface HrWorkspaceSnapshot {
  employees: HrEmployee[];
  matrix: Record<string, string[]>;
  dispatches: HrSupportRecord[];
  stores: {
    storeId: string;
    storeName: string;
    grossProfitRef: number;
    postedToFinance: boolean;
    lastSyncedAt?: string;
  }[];
}

const DEFAULT_SNAPSHOT: HrWorkspaceSnapshot = {
  employees: [
    {
      id: 'E001',
      name: '林佳穎',
      homeStore: '台北大安店',
      type: 'FULL_TIME',
      baseSalary: 38000,
      hourlyRate: 0,
      skills: ['收銀資格', '生鮮處理', '熟食烘焙'],
      scheduledHours: 168,
      actualClockHours: 174,
      hasClockAnomaly: false,
      lateOrAbsenceCount: 0,
    },
    {
      id: 'E002',
      name: '陳志明',
      homeStore: '台北大安店',
      type: 'FULL_TIME',
      baseSalary: 41000,
      hourlyRate: 0,
      skills: ['收銀資格', '生鮮處理', '堆高機證照'],
      certExpiringSoon: '堆高機證照 12 天後到期',
      scheduledHours: 168,
      actualClockHours: 168,
      hasClockAnomaly: false,
      lateOrAbsenceCount: 0,
    },
    {
      id: 'E003',
      name: '黃子瑜',
      homeStore: '台北大安店',
      type: 'PART_TIME',
      baseSalary: 0,
      hourlyRate: 195,
      skills: ['收銀資格'],
      scheduledHours: 96,
      actualClockHours: 92,
      hasClockAnomaly: true,
      lateOrAbsenceCount: 0,
    },
    {
      id: 'E004',
      name: '張家豪',
      homeStore: '台北信義店',
      type: 'PART_TIME',
      baseSalary: 0,
      hourlyRate: 200,
      skills: ['收銀資格', '生鮮處理'],
      scheduledHours: 88,
      actualClockHours: 94,
      hasClockAnomaly: false,
      lateOrAbsenceCount: 1,
    },
    {
      id: 'E005',
      name: '吳雅婷',
      homeStore: '新北板橋店',
      type: 'FULL_TIME',
      baseSalary: 36500,
      hourlyRate: 0,
      skills: ['生鮮處理', '熟食烘焙', '堆高機證照'],
      scheduledHours: 168,
      actualClockHours: 168,
      hasClockAnomaly: false,
      lateOrAbsenceCount: 0,
    },
  ],
  matrix: {
    '12/15 二-EARLY': ['E001', 'E002'],
    '12/15 二-LATE': ['E001', 'E003'],
    '12/15 二-PEAK_SUPPORT': ['E004'],
    '12/16 三-EARLY': ['E001'],
    '12/16 三-LATE': ['E002', 'E003'],
    '12/16 三-PEAK_SUPPORT': [],
  },
  dispatches: [
    {
      id: 'SUP-20261215-01',
      requestStore: '台北大安店',
      supportStore: '台北信義店',
      employeeId: 'E004',
      reason: '晚間 18:00 結帳排隊逾 6 人',
      hours: 3,
      status: 'COMPLETED',
      costCenter: 'REQUEST_STORE',
    },
    {
      id: 'SUP-20261215-02',
      requestStore: '台北大安店',
      supportStore: '台北大安店',
      employeeId: 'E002',
      reason: '生鮮理貨區支援 2 號收銀台',
      hours: 2,
      status: 'ACCEPTED',
      costCenter: 'REQUEST_STORE',
    },
  ],
  stores: [
    { storeId: 'PX-001', storeName: '台北大安店', grossProfitRef: 420000, postedToFinance: false },
    { storeId: 'PX-012', storeName: '台北信義店', grossProfitRef: 385000, postedToFinance: true, lastSyncedAt: '2026-12-14 21:10' },
    { storeId: 'PX-028', storeName: '新北板橋店', grossProfitRef: 340000, postedToFinance: false },
  ],
};

let memorySnapshot: HrWorkspaceSnapshot = structuredClone(DEFAULT_SNAPSHOT);

async function tryApi<T>(path: string, init?: RequestInit): Promise<T | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const hrService = {
  async getWorkspaceSnapshot(): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr');
    if (remote && Array.isArray(remote.employees)) {
      memorySnapshot = remote;
      return remote;
    }
    return structuredClone(memorySnapshot);
  },

  async toggleEmployeeSkill(employeeId: string, skill: SkillTag): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/employees', {
      method: 'PATCH',
      body: JSON.stringify({ employeeId, skill }),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    memorySnapshot.employees = memorySnapshot.employees.map((emp) => {
      if (emp.id !== employeeId) return emp;
      const exists = emp.skills.includes(skill);
      return {
        ...emp,
        skills: exists ? emp.skills.filter((s) => s !== skill) : [...emp.skills, skill],
      };
    });
    return structuredClone(memorySnapshot);
  },

  async toggleShiftCell(cellKey: string, employeeId: string): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/schedules', {
      method: 'PATCH',
      body: JSON.stringify({ cellKey, employeeId }),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    const current = memorySnapshot.matrix[cellKey] ?? [];
    memorySnapshot.matrix[cellKey] = current.includes(employeeId)
      ? current.filter((id) => id !== employeeId)
      : [...current, employeeId];
    return structuredClone(memorySnapshot);
  },

  async createSupportDispatch(input: {
    requestStore: string;
    employeeId: string;
    hours: number;
    reason: string;
    costCenter: CostCenterMode;
  }): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/supports', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    const emp = memorySnapshot.employees.find((e) => e.id === input.employeeId);
    const safeHours = Math.max(1, Number(input.hours) || 1);
    const record: HrSupportRecord = {
      id: `SUP-${Date.now().toString().slice(-6)}`,
      requestStore: input.requestStore,
      supportStore: emp?.homeStore ?? input.requestStore,
      employeeId: input.employeeId,
      reason: input.reason.trim() || '尖峰支援收銀',
      hours: safeHours,
      status: 'ACCEPTED',
      costCenter: input.costCenter,
    };

    memorySnapshot.dispatches = [record, ...memorySnapshot.dispatches];
    memorySnapshot.employees = memorySnapshot.employees.map((item) =>
      item.id === input.employeeId
        ? { ...item, actualClockHours: item.actualClockHours + safeHours }
        : item
    );
    return structuredClone(memorySnapshot);
  },

  async completeSupportDispatch(dispatchId: string): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/supports', {
      method: 'PATCH',
      body: JSON.stringify({ id: dispatchId, status: 'COMPLETED' }),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    memorySnapshot.dispatches = memorySnapshot.dispatches.map((d) =>
      d.id === dispatchId ? { ...d, status: 'COMPLETED' } : d
    );
    return structuredClone(memorySnapshot);
  },

  async resolveClockAnomaly(employeeId: string): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/attendance', {
      method: 'PATCH',
      body: JSON.stringify({ employeeId }),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    memorySnapshot.employees = memorySnapshot.employees.map((emp) =>
      emp.id === employeeId
        ? { ...emp, actualClockHours: emp.scheduledHours, hasClockAnomaly: false }
        : emp
    );
    return structuredClone(memorySnapshot);
  },

  calculateEmployeeSalary(
    emp: HrEmployee,
    dispatches: HrSupportRecord[],
    options?: { attendanceBonus?: number; supportAllowancePerHr?: number }
  ) {
    const bonusStd = options?.attendanceBonus ?? 1500;
    const supportRate = options?.supportAllowancePerHr ?? 60;

    const supportHours = dispatches
      .filter((d) => d.employeeId === emp.id && d.status !== 'CALLING')
      .reduce((sum, d) => sum + d.hours, 0);

    const baseOrHourlyPay =
      emp.type === 'FULL_TIME' ? emp.baseSalary : emp.actualClockHours * emp.hourlyRate;

    const overtimeHours = Math.max(0, emp.actualClockHours - emp.scheduledHours);
    const overtimeUnit =
      emp.type === 'FULL_TIME'
        ? Math.round((emp.baseSalary / 240) * 1.34)
        : Math.round(emp.hourlyRate * 1.34);
    const overtimePay = overtimeHours * overtimeUnit;

    const supportAllowance = supportHours * supportRate;
    const attendanceBonus = emp.lateOrAbsenceCount === 0 ? bonusStd : 0;
    const totalPay = baseOrHourlyPay + overtimePay + supportAllowance + attendanceBonus;

    return {
      supportHours,
      baseOrHourlyPay,
      overtimeHours,
      overtimePay,
      supportAllowance,
      attendanceBonus,
      totalPay,
    };
  },

  calculateStoreFinanceSummaries(
    snapshot: HrWorkspaceSnapshot,
    options?: { attendanceBonus?: number; supportAllowancePerHr?: number }
  ): HrStoreFinanceSummary[] {
    const supportRate = options?.supportAllowancePerHr ?? 60;

    return snapshot.stores.map((st) => {
      const homePayrollTotal = snapshot.employees
        .filter((e) => e.homeStore === st.storeName)
        .reduce(
          (sum, emp) => sum + this.calculateEmployeeSalary(emp, snapshot.dispatches, options).totalPay,
          0
        );

      const supportCostShare = snapshot.dispatches
        .filter((d) => d.status !== 'CALLING')
        .reduce((sum, d) => {
          const targetStore = d.costCenter === 'REQUEST_STORE' ? d.requestStore : d.supportStore;
          const emp = snapshot.employees.find((e) => e.id === d.employeeId);
          const hourly = emp?.type === 'PART_TIME' ? emp.hourlyRate : 195;
          return targetStore === st.storeName ? sum + d.hours * (hourly + supportRate) : sum;
        }, 0);

      const totalHrCost = homePayrollTotal + supportCostShare;
      const estimatedNetProfit = st.grossProfitRef - totalHrCost;

      return {
        ...st,
        homePayrollTotal,
        supportCostShare,
        totalHrCost,
        estimatedNetProfit,
      };
    });
  },

  async postStorePayrollToFinance(storeName: string): Promise<HrWorkspaceSnapshot> {
    const remote = await tryApi<HrWorkspaceSnapshot>('/api/hr/salaries', {
      method: 'POST',
      body: JSON.stringify({ storeName }),
    });
    if (remote) {
      memorySnapshot = remote;
      return structuredClone(memorySnapshot);
    }

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    memorySnapshot.stores = memorySnapshot.stores.map((st) =>
      st.storeName === storeName ? { ...st, postedToFinance: true, lastSyncedAt: now } : st
    );
    return structuredClone(memorySnapshot);
  },
};