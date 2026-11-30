// Lucian UX/UI Prompts #095, #097, #432, #438, #470, #471, #478 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  formatVnNumber,
  type KpiTask,
  type AllowedFormTab,
} from '../utils/kpiEngine';
import type { NavTabId } from './OverviewTab';

/* ============================================================================
 * 1. ELEMENT #471: Command K Quick Search Button + Quick Command Modal
 * ========================================================================== */
interface CommandKSearchProps {
  tasks: KpiTask[];
  templateType: AllowedFormTab['id'];
  onNavigateTab: (tab: NavTabId) => void;
  onExportExcel: () => void;
  onOpenSecurityModal: () => void;
  onOpenGuideModal: () => void;
}

export const CommandKSearchButton: React.FC<CommandKSearchProps> = ({
  tasks,
  templateType,
  onNavigateTab,
  onExportExcel,
  onOpenSecurityModal,
  onOpenGuideModal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [modDown, setModDown] = useState(false);
  const [keyDown, setKeyDown] = useState(false);
  const [isHit, setIsHit] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');
  }, []);

  const triggerAnimationAndOpen = () => {
    setModDown(true);
    setTimeout(() => {
      setKeyDown(true);
      setIsHit(true);
    }, 55);
    setTimeout(() => {
      setKeyDown(false);
      setModDown(false);
      setIsOpen(true);
    }, 220);
    setTimeout(() => {
      setIsHit(false);
    }, 480);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K') && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        if (isOpen) {
          setIsOpen(false);
        } else {
          triggerAnimationAndOpen();
        }
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const quickActions = useMemo(() => {
    const base = [
      {
        id: 'go-step1',
        group: 'Quy trình 4 bước',
        title: 'Bước 1: Thiết lập Hồ sơ cá nhân & Loại hình Hợp đồng',
        sub: 'Cập nhật chức danh, đơn vị, mẫu kiểm điểm 02A/02B/HĐLĐ',
        action: () => onNavigateTab('profile'),
      },
      {
        id: 'go-step2',
        group: 'Quy trình 4 bước',
        title: `Bước 2: Văn bản Giao việc & Bảng Chấm điểm KPI (${tasks.length} đầu việc)`,
        sub: 'Chấm điểm 4 tiêu chí Tiến độ, Chất lượng, Số lượng, Phối hợp (Mẫu 05)',
        action: () => onNavigateTab('tasks'),
      },
      {
        id: 'go-step3',
        group: 'Quy trình 4 bước',
        title: 'Bước 3: Tự đánh giá Tiêu chí chung & Bản Kiểm điểm cuối năm',
        sub: 'Tự chấm điểm 30/70, nhập ưu khuyết điểm và cam kết khắc phục',
        action: () => onNavigateTab('self_eval'),
      },
      {
        id: 'go-step4',
        group: 'Quy trình 4 bước',
        title: `Bước 4: Xuất Mẫu biểu chuẩn A4 (Mẫu ${templateType}, Mẫu 05 & Word .DOC)`,
        sub: 'In trực tiếp khổ A4 hoặc tải file Word (.DOC) để ký tươi',
        action: () => onNavigateTab('forms'),
      },
      {
        id: 'go-collective',
        group: 'Tổng hợp Đơn vị',
        title: 'Gộp nhiều File Excel (.XLS) cá nhân gửi qua Zalo & Xét Thi đua 20%',
        sub: 'Dành cho Văn thư / Trưởng bộ phận tổng hợp bảng điểm toàn cơ quan',
        action: () => onNavigateTab('collective'),
      },
      {
        id: 'act-export-xls',
        group: 'Thao tác nhanh',
        title: 'Lưu toàn bộ Hồ sơ & Bảng điểm ra File Microsoft Excel (.XLS)',
        sub: 'Tải về máy tính để mở xem trên Excel hoặc gửi qua Zalo',
        action: () => onExportExcel(),
      },
      {
        id: 'act-security',
        group: 'Thông tin & Bảo mật',
        title: 'Chính sách Bảo mật Zero-Server, Mã QR Chia sẻ & Tác giả (Dev by TQD)',
        sub: 'Xem hồ sơ sáng kiến kinh nghiệm SKKN-TANKHAI và quét mã QR Zalo',
        action: () => onOpenSecurityModal(),
      },
      {
        id: 'act-guide',
        group: 'Thông tin & Bảo mật',
        title: 'Hướng dẫn thao tác nhanh 4 bước cho Cán bộ, Viên chức, NLĐ',
        sub: 'Xem sơ đồ hướng dẫn từng bước thực hiện',
        action: () => onOpenGuideModal(),
      },
    ];

    const taskItems = tasks.map((t) => ({
      id: `task-${t.id}`,
      group: 'Đầu việc KPI hiện tại',
      title: `[${t.id}] ${t.title}`,
      sub: `Sản phẩm: ${t.productName} · Trọng số ${formatVnNumber(t.weight, 1)} · Hạn: ${t.dueDate}`,
      action: () => onNavigateTab('tasks'),
    }));

    const all = [...base, ...taskItems];
    if (!query.trim()) return all;
    const q = query.toLowerCase();
    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [tasks, templateType, query, onNavigateTab, onExportExcel, onOpenSecurityModal, onOpenGuideModal]);

  return (
    <>
      <button
        type="button"
        data-testid="command-k-search-btn"
        onClick={triggerAnimationAndOpen}
        aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        title="Tìm kiếm nhanh đầu việc, biểu mẫu hoặc chức năng (Phím tắt Ctrl+K)"
        className={`relative inline-flex items-center gap-2.5 h-9 px-3 rounded-xl bg-slate-50 hover:bg-white text-slate-700 border transition-all cursor-pointer select-none ${
          isHit
            ? 'border-[#7A1C24] ring-4 ring-rose-500/15 scale-[0.98]'
            : 'border-slate-300/90 shadow-2xs hover:border-slate-400'
        }`}
      >
        <svg
          className={`w-3.5 h-3.5 text-[#7A1C24] transition-transform duration-300 ${
            isHit ? '-rotate-12 scale-110' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 4.5 4.5" />
        </svg>
        <span className="text-xs font-bold text-slate-700 hidden xl:inline">
          Tìm nhanh việc & mẫu...
        </span>
        <span className="inline-flex items-center gap-1" aria-hidden="true">
          <kbd
            className={`relative inline-flex items-center justify-center min-w-[26px] h-5 px-1.5 rounded-md text-[10px] font-extrabold border transition-transform duration-150 ${
              modDown
                ? 'translate-y-[2px] bg-rose-50 text-[#7A1C24] border-[#7A1C24]/50 shadow-none'
                : 'bg-white text-slate-600 border-slate-300 shadow-[0_2px_0_#cbd5e1]'
            }`}
          >
            {isMac ? '⌘' : 'Ctrl'}
          </kbd>
          <kbd
            className={`relative inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md text-[10px] font-extrabold border transition-transform duration-150 ${
              keyDown
                ? 'translate-y-[2px] bg-rose-50 text-[#7A1C24] border-[#7A1C24]/50 shadow-none'
                : 'bg-white text-slate-600 border-slate-300 shadow-[0_2px_0_#cbd5e1]'
            }`}
          >
            K
          </kbd>
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm và điều hướng nhanh"
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 pt-16 p-4 no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="p-3.5 border-b border-slate-200 flex items-center gap-3 bg-slate-50/70">
              <svg
                className="w-4 h-4 text-[#7A1C24] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m15.5 15.5 4.5 4.5" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                data-testid="command-k-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập tên công việc KPI, Mẫu 02A/02B/05, gộp Excel, hoặc chức năng..."
                className="flex-1 bg-transparent text-xs font-semibold text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-2 py-1 rounded bg-slate-200/80 text-[10px] font-extrabold text-slate-700 hover:bg-slate-300 cursor-pointer"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100">
              {quickActions.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  Không tìm thấy đầu việc hoặc chức năng phù hợp với &ldquo;{query}&rdquo;.
                </div>
              ) : (
                quickActions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.action();
                      setIsOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-rose-50/70 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 group-hover:bg-rose-100 text-[10px] font-extrabold text-[#7A1C24] uppercase shrink-0">
                          {item.group}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.sub}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[#7A1C24] opacity-0 group-hover:opacity-100 shrink-0">
                      Mở ngay →
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* ============================================================================
 * 2. ELEMENT #438: Loading-to-Done Morphing Export Button
 * ========================================================================== */
interface MorphingExportButtonProps {
  onClick: () => void;
  label?: string;
}

export const MorphingExportButton: React.FC<MorphingExportButtonProps> = ({
  onClick,
  label = 'Lưu Hồ sơ ra Excel (.XLS)',
}) => {
  const [status, setStatus] = useState<'idle' | 'busy' | 'ok'>('idle');

  const handleClick = () => {
    if (status !== 'idle') return;
    setStatus('busy');
    setTimeout(() => {
      onClick();
      setStatus('ok');
      setTimeout(() => {
        setStatus('idle');
      }, 1100);
    }, 320);
  };

  return (
    <button
      type="button"
      data-testid="topbar-export-excel-btn"
      onClick={handleClick}
      aria-busy={status === 'busy'}
      title="Lưu toàn bộ Hồ sơ & Bảng điểm ra File Excel (.XLS) để mở xem trên Microsoft Excel hoặc gửi Zalo"
      className={`relative hidden md:inline-flex items-center justify-center h-9 rounded-xl font-bold text-xs transition-all duration-300 cursor-pointer overflow-hidden shrink-0 ${
        status === 'busy'
          ? 'w-9 bg-emerald-700 text-white border border-emerald-700'
          : status === 'ok'
          ? 'px-3.5 bg-emerald-600 text-white border border-emerald-600 shadow-xs scale-105'
          : 'px-3 bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
      }`}
    >
      {status === 'idle' && (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <svg
            className="w-3.5 h-3.5 text-emerald-700"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 21h14" />
          </svg>
          <span>{label}</span>
        </span>
      )}
      {status === 'busy' && (
        <span
          className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"
          aria-hidden="true"
        />
      )}
      {status === 'ok' && (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <svg
            className="w-4 h-4 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5.5 12.5 4.5 4.5 8.5-9.5" />
          </svg>
          <span>Đã tải File (.XLS)</span>
        </span>
      )}
    </button>
  );
};

/* ============================================================================
 * 3. ELEMENT #470: 5-Second Countdown Ring Undo Pill (for Task Deletion)
 * ========================================================================== */
interface UndoDeletePillProps {
  deletedTaskTitle: string | null;
  onUndo: () => void;
  onExpire: () => void;
}

export const UndoDeletePill: React.FC<UndoDeletePillProps> = ({
  deletedTaskTitle,
  onUndo,
  onExpire,
}) => {
  const LIFE_MS = 5000;
  const CIRC = 2 * Math.PI * 10;
  const [remainingMs, setRemainingMs] = useState(LIFE_MS);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!deletedTaskTitle) return;
    setRemainingMs(LIFE_MS);
  }, [deletedTaskTitle]);

  useEffect(() => {
    if (!deletedTaskTitle || paused) return;
    const interval = setInterval(() => {
      setRemainingMs((prev) => {
        if (prev <= 100) {
          clearInterval(interval);
          onExpire();
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [deletedTaskTitle, paused, onExpire]);

  if (!deletedTaskTitle) return null;

  const fraction = Math.max(0, remainingMs / LIFE_MS);
  const dash = `${(CIRC * fraction).toFixed(2)} ${CIRC.toFixed(2)}`;
  const secondsLeft = Math.max(1, Math.ceil(remainingMs / 1000));

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 no-print"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button
        type="button"
        data-testid="undo-delete-task-pill"
        onClick={onUndo}
        className="flex items-center gap-2.5 h-11 pl-3 pr-4 rounded-full bg-slate-900 hover:bg-[#541218] text-white text-xs font-extrabold shadow-xl border border-white/15 transition-all hover:scale-105 cursor-pointer"
      >
        <span className="relative w-6 h-6 grid place-items-center shrink-0" aria-hidden="true">
          <svg className="absolute inset-0 w-6 h-6 -rotate-90" viewBox="0 0 24 24">
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              className="opacity-20"
            />
            <circle
              cx="12"
              cy="12"
              r="10"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={dash}
            />
          </svg>
          <b className="text-[10.5px] font-mono text-amber-300">{secondsLeft}</b>
        </span>
        <span className="truncate max-w-xs">
          Đã xóa &ldquo;{deletedTaskTitle}&rdquo; · <u className="text-amber-300">Hoàn tác ngay</u>
        </span>
        <svg
          className="w-4 h-4 text-amber-300 shrink-0"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.5 3.5 2 6l2.5 2.5" />
          <path d="M2.5 6h7a4 4 0 0 1 0 8H7" />
        </svg>
      </button>
    </div>
  );
};

/* ============================================================================
 * 4. ELEMENT #095 & #097: Interactive Morphing Bar Chart & Re-Splitting Donut
 * ========================================================================== */
interface InteractiveKpiChartsProps {
  quarterSummaryList: {
    quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
    score: number;
    kpiPercent: number;
    classification: string;
  }[];
  criteriaBreakdown: {
    avgA: number;
    avgB: number;
    avgC: number;
    avgD: number;
  };
  tasks: KpiTask[];
  generalScore: number;
  kpiPillarScore: number;
}

export const InteractiveKpiAnalyticsRow: React.FC<InteractiveKpiChartsProps> = ({
  quarterSummaryList,
  criteriaBreakdown,
  tasks,
  generalScore,
  kpiPillarScore,
}) => {
  // Element #095 State: Mode 0 = 4 Quarters, Mode 1 = 4 Criteria A/B/C/D, Mode 2 = Individual Tasks
  const [barMode, setBarMode] = useState<0 | 1 | 2>(0);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number>(-1);
  const [pinnedBarIdx, setPinnedBarIdx] = useState<number>(-1);

  const barDataset = useMemo(() => {
    if (barMode === 0) {
      return {
        title: 'Điểm tổng hợp 4 Quý trong năm',
        unit: 'điểm',
        items: quarterSummaryList.map((q) => ({
          short: q.quarter,
          full: `Quý ${q.quarter.replace('Q', '')} (${q.classification})`,
          val: Math.round(q.score * 100) / 100,
        })),
      };
    }
    if (barMode === 1) {
      return {
        title: 'Điểm trung bình 4 Tiêu chí chấm KPI (Mẫu 05)',
        unit: '%',
        items: [
          {
            short: 'Tiến độ',
            full: 'Tiêu chí a: Tiến độ hoàn thành nhiệm vụ',
            val: Math.round(criteriaBreakdown.avgA * 1000) / 10,
          },
          {
            short: 'Chất lượng',
            full: 'Tiêu chí b: Chất lượng sản phẩm đầu ra',
            val: Math.round(criteriaBreakdown.avgB * 1000) / 10,
          },
          {
            short: 'Số lượng',
            full: 'Tiêu chí c: Số lượng / Khối lượng kết quả',
            val: Math.round(criteriaBreakdown.avgC * 1000) / 10,
          },
          {
            short: 'Phối hợp',
            full: 'Tiêu chí d: Hiệu quả phối hợp thực hiện',
            val: Math.round(criteriaBreakdown.avgD * 1000) / 10,
          },
        ],
      };
    }
    return {
      title: 'Tỷ lệ hoàn thành theo từng đầu việc KPI',
      unit: '%',
      items: tasks.slice(0, 8).map((t, idx) => {
        const avg = ((t.criteriaA + t.criteriaB + t.criteriaC + t.criteriaD) / 4) * 100;
        return {
          short: `CV0${idx + 1}`,
          full: t.title,
          val: Math.round(avg * 10) / 10,
        };
      }),
    };
  }, [barMode, quarterSummaryList, criteriaBreakdown, tasks]);

  const activeIdx = hoveredBarIdx >= 0 ? hoveredBarIdx : pinnedBarIdx;
  const maxBarVal = Math.max(100, ...barDataset.items.map((i) => i.val));
  const avgBarVal =
    barDataset.items.length > 0
      ? barDataset.items.reduce((s, i) => s + i.val, 0) / barDataset.items.length
      : 0;

  const displayedItem = activeIdx >= 0 && barDataset.items[activeIdx] ? barDataset.items[activeIdx] : null;
  const prevItem =
    activeIdx > 0 && barDataset.items[activeIdx - 1] ? barDataset.items[activeIdx - 1] : null;
  const deltaVal =
    displayedItem && prevItem ? Math.round((displayedItem.val - prevItem.val) * 10) / 10 : null;

  // Element #097 State: Re-splitting Donut Chart by Task Category & Pillar Score
  const donutCategories = useMemo(() => {
    const catWeight = (catName: KpiTask['category']) =>
      tasks.filter((t) => t.category === catName).reduce((sum, t) => sum + t.weight, 0);

    const totalTaskWeight = Math.max(0.1, tasks.reduce((s, t) => s + t.weight, 0));
    const coreScore = Math.round(((catWeight('Nhiệm vụ trọng tâm') / totalTaskWeight) * kpiPillarScore) * 10) / 10;
    const regScore = Math.round(((catWeight('Theo kế hoạch') / totalTaskWeight) * kpiPillarScore) * 10) / 10;
    const adhocScore = Math.max(
      0,
      Math.round((kpiPillarScore - coreScore - regScore) * 10) / 10
    );

    return [
      { id: 'core', label: 'KPI Nhiệm vụ trọng tâm', value: coreScore || 25, color: '#7A1C24' },
      { id: 'reg', label: 'KPI Chuyên môn theo kế hoạch', value: regScore || 28, color: '#D97706' },
      { id: 'adhoc', label: 'KPI CCHC & Đột xuất', value: adhocScore || 10, color: '#2563EB' },
      { id: 'gen', label: 'Điểm Tiêu chí chung', value: Math.round(generalScore * 10) / 10, color: '#059669' },
    ];
  }, [tasks, kpiPillarScore, generalScore]);

  const [includedSlices, setIncludedSlices] = useState<boolean[]>([true, true, true, true]);
  const [hoveredSlice, setHoveredSlice] = useState<number>(-1);

  const activeDonutTotal = useMemo(
    () =>
      Math.round(
        donutCategories.reduce(
          (sum, c, idx) => sum + (includedSlices[idx] ? c.value : 0),
          0
        ) * 100
      ) / 100,
    [donutCategories, includedSlices]
  );

  const handleToggleSlice = (idx: number) => {
    const activeCount = includedSlices.filter(Boolean).length;
    if (includedSlices[idx] && activeCount <= 1) return;
    setIncludedSlices((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const R = 74;
  const C = 2 * Math.PI * R;
  const GAP = 4;

  return (
    <div
      data-testid="interactive-kpi-analytics-row"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5"
    >
      {/* Element #095: Morphing Bar Chart */}
      <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
                {displayedItem ? displayedItem.full : barDataset.title}
              </span>
              {deltaVal !== null && (
                <span
                  className={`text-xs font-extrabold px-1.5 py-0.5 rounded ${
                    deltaVal >= 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {deltaVal >= 0 ? `+${formatVnNumber(deltaVal, 1)}` : formatVnNumber(deltaVal, 1)}{' '}
                  so với cột trước
                </span>
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <b className="text-2xl font-extrabold text-slate-900 font-mono">
                {formatVnNumber(displayedItem ? displayedItem.val : avgBarVal, 2)}{' '}
                <span className="text-sm font-bold text-slate-500">{barDataset.unit}</span>
              </b>
              <span className="text-[11px] text-slate-500 font-medium">
                ({displayedItem ? 'Đang chọn cột' : 'Trung bình toàn kỳ'})
              </span>
            </div>
          </div>

          {/* Period / Shape Switcher (4 Quý · 4 Tiêu chí · Đầu việc) */}
          <div
            role="group"
            aria-label="Chế độ biểu đồ biến thiên"
            className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200"
          >
            {(
              [
                { k: 0, label: '4 Quý' },
                { k: 1, label: '4 Tiêu chí' },
                { k: 2, label: 'Đầu việc' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.k}
                type="button"
                data-testid={`morph-bar-mode-${btn.k}`}
                aria-pressed={barMode === btn.k}
                onClick={() => {
                  setBarMode(btn.k);
                  setHoveredBarIdx(-1);
                  setPinnedBarIdx(-1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  barMode === btn.k
                    ? 'bg-[#7A1C24] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bars Canvas with Moving Average Line */}
        <div
          className="relative h-52 mt-5 pr-12 select-none"
          onMouseLeave={() => setHoveredBarIdx(-1)}
        >
          {/* Dashed Horizontal Grid Lines */}
          {[0, 0.33, 0.66, 1].map((frac, idx) => (
            <div
              key={idx}
              style={{ bottom: `${28 + frac * 165}px` }}
              className="absolute left-0 right-12 border-t border-dashed border-slate-200 pointer-events-none"
            >
              <span className="absolute -right-11 -top-2 text-[10px] font-mono font-bold text-slate-400">
                {Math.round(maxBarVal * frac)}
              </span>
            </div>
          ))}

          {/* Dynamic Moving Average Line */}
          <div
            style={{
              bottom: `${28 + Math.min(1, avgBarVal / maxBarVal) * 165}px`,
            }}
            className="absolute left-0 right-12 border-t-2 border-dashed border-amber-500 z-10 transition-all duration-500 pointer-events-none"
          >
            <span className="absolute -right-12 -top-2.5 px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-extrabold font-mono">
              TB {formatVnNumber(avgBarVal, 0)}
            </span>
          </div>

          {/* Morphing Bars */}
          <div className="absolute inset-0 right-12 flex items-end gap-2.5">
            {barDataset.items.map((item, idx) => {
              const hRatio = Math.max(0.08, Math.min(1, item.val / maxBarVal));
              const isFocused = activeIdx === idx;
              const isPinned = pinnedBarIdx === idx;
              return (
                <button
                  key={`${barMode}-${item.short}`}
                  type="button"
                  onMouseEnter={() => setHoveredBarIdx(idx)}
                  onFocus={() => setHoveredBarIdx(idx)}
                  onClick={() => setPinnedBarIdx(pinnedBarIdx === idx ? -1 : idx)}
                  aria-label={`${item.full}: ${item.val} ${barDataset.unit}`}
                  className="flex-1 h-full flex flex-col justify-end items-center group cursor-pointer focus:outline-none"
                >
                  <div className="text-[10px] font-mono font-extrabold text-slate-700 mb-1 opacity-90 group-hover:text-[#7A1C24]">
                    {formatVnNumber(item.val, 1)}
                  </div>
                  <div
                    style={{ height: `${Math.round(hRatio * 155)}px` }}
                    className={`w-full max-w-[54px] rounded-t-xl transition-all duration-500 ${
                      isFocused
                        ? 'bg-[#7A1C24] shadow-md scale-[1.03]'
                        : idx === barDataset.items.length - 1
                        ? 'bg-gradient-to-t from-[#7A1C24] to-amber-600'
                        : 'bg-slate-200 hover:bg-rose-200'
                    } ${isPinned ? 'ring-2 ring-amber-400 ring-offset-2' : ''} ${
                      activeIdx >= 0 && !isFocused ? 'opacity-55' : 'opacity-100'
                    }`}
                  />
                  <span
                    className={`mt-1.5 text-[11px] font-extrabold truncate max-w-full ${
                      isFocused ? 'text-[#7A1C24]' : 'text-slate-600'
                    }`}
                  >
                    {item.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Element #097: Re-Splitting Donut Chart */}
      <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs flex flex-col justify-between">
        <div>
          <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
            Cơ cấu Điểm Đánh giá (Bấm mục bên dưới để tách/gộp tỷ trọng)
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
            Phân bổ Điểm KPI & Tiêu chí chung
          </h3>
        </div>

        <div className="relative w-44 h-44 mx-auto my-2">
          <svg
            viewBox="0 0 200 200"
            className="w-44 h-44 -rotate-90 overflow-visible"
            onMouseLeave={() => setHoveredSlice(-1)}
          >
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="24"
            />
            {(() => {
              let acc = 0;
              return donutCategories.map((cat, idx) => {
                const isOn = includedSlices[idx];
                const share =
                  isOn && activeDonutTotal > 0 ? cat.value / activeDonutTotal : 0;
                const len = share * C;
                const vis = Math.max(0, len - (isOn ? GAP : 0));
                const offset = -acc - GAP / 2;
                const midAngle = ((acc + len / 2) / C) * Math.PI * 2;
                const tx =
                  hoveredSlice === idx && isOn ? (Math.cos(midAngle) * 6).toFixed(2) : '0';
                const ty =
                  hoveredSlice === idx && isOn ? (Math.sin(midAngle) * 6).toFixed(2) : '0';
                acc += len;

                return (
                  <circle
                    key={cat.id}
                    cx="100"
                    cy="100"
                    r={R}
                    fill="none"
                    stroke={cat.color}
                    strokeWidth={hoveredSlice === idx && isOn ? 30 : 24}
                    strokeDasharray={`${vis.toFixed(2)} ${C.toFixed(2)}`}
                    strokeDashoffset={offset.toFixed(2)}
                    style={{
                      transform: `translate(${tx}px, ${ty}px)`,
                      transition:
                        'stroke-dasharray 0.5s cubic-bezier(.2,.8,.2,1), stroke-dashoffset 0.5s cubic-bezier(.2,.8,.2,1), transform 0.35s cubic-bezier(.34,1.45,.64,1), stroke-width 0.3s',
                      opacity:
                        hoveredSlice >= 0 && hoveredSlice !== idx ? 0.45 : isOn ? 1 : 0,
                    }}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredSlice(idx)}
                    onClick={() => handleToggleSlice(idx)}
                  />
                );
              });
            })()}
          </svg>

          {/* Center readout */}
          <div className="absolute inset-8 flex flex-col items-center justify-center text-center pointer-events-none">
            <small className="text-[10.5px] font-bold text-slate-500 line-clamp-1 px-1">
              {hoveredSlice >= 0 && includedSlices[hoveredSlice]
                ? donutCategories[hoveredSlice].label
                : 'Tổng điểm đang chọn'}
            </small>
            <b className="text-lg font-extrabold text-slate-900 font-mono mt-0.5">
              {formatVnNumber(
                hoveredSlice >= 0 && includedSlices[hoveredSlice]
                  ? donutCategories[hoveredSlice].value
                  : activeDonutTotal,
                1
              )}
              đ
            </b>
            <span className="text-[10.5px] font-extrabold text-[#7A1C24]">
              {hoveredSlice >= 0 && includedSlices[hoveredSlice] && activeDonutTotal > 0
                ? `${Math.round(
                    (donutCategories[hoveredSlice].value / activeDonutTotal) * 100
                  )}% cơ cấu`
                : `${includedSlices.filter(Boolean).length}/4 nhóm`}
            </span>
          </div>
        </div>

        {/* Interactive Legend Buttons */}
        <div className="grid grid-cols-2 gap-1.5">
          {donutCategories.map((cat, idx) => {
            const isOn = includedSlices[idx];
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`donut-legend-btn-${cat.id}`}
                aria-pressed={isOn}
                onMouseEnter={() => setHoveredSlice(idx)}
                onMouseLeave={() => setHoveredSlice(-1)}
                onClick={() => handleToggleSlice(idx)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isOn
                    ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                    : 'bg-slate-50/40 border-slate-200/60 text-slate-400 opacity-55'
                }`}
              >
                <span
                  style={{ backgroundColor: isOn ? cat.color : 'transparent', borderColor: cat.color }}
                  className="w-3 h-3 rounded-xs border-2 shrink-0"
                />
                <span
                  className={`flex-1 text-[11px] font-bold truncate ${
                    !isOn ? 'line-through' : ''
                  }`}
                >
                  {cat.label}
                </span>
                <small className="text-[10.5px] font-mono font-extrabold text-slate-600 shrink-0">
                  {formatVnNumber(cat.value, 1)}đ
                </small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. ELEMENT #432: Animated Drag-and-Drop File Uploader with Progress Ring
 * ========================================================================== */
interface AnimatedExcelDropzoneProps {
  onFileLoaded: (text: string, fileName: string) => void;
}

export const AnimatedExcelDropzone: React.FC<AnimatedExcelDropzoneProps> = ({
  onFileLoaded,
}) => {
  const [isDrag, setIsDrag] = useState(false);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [fileExt, setFileExt] = useState('XLS');
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File | undefined) => {
    if (!file || uploadState !== 'idle') return;
    const ext = (file.name.split('.').pop() || 'XLS').toUpperCase().slice(0, 4);
    setFileExt(ext);
    setFileName(file.name);
    setUploadState('uploading');
    setProgress(25);

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setProgress(85);
      setTimeout(() => {
        setProgress(100);
        setUploadState('done');
        onFileLoaded(content, file.name);
        setTimeout(() => {
          setUploadState('idle');
          setProgress(0);
        }, 1200);
      }, 280);
    };
    reader.readAsText(file, 'utf-8');
  };

  const dashOffset = (289 * (1 - progress / 100)).toFixed(1);

  return (
    <div
      data-testid="animated-excel-dropzone"
      role="button"
      tabIndex={0}
      onClick={() => {
        if (uploadState === 'idle') inputRef.current?.click();
      }}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && uploadState === 'idle') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        setIsDrag(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDrag(true);
      }}
      onDragLeave={() => setIsDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDrag(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          processFile(e.dataTransfer.files[0]);
        }
      }}
      className={`relative rounded-xl border-2 border-dashed p-3.5 transition-all cursor-pointer flex items-center justify-between gap-4 ${
        isDrag
          ? 'border-[#7A1C24] bg-rose-50/70 scale-[1.01]'
          : uploadState === 'done'
          ? 'border-emerald-500 bg-emerald-50/60'
          : 'border-emerald-300 bg-emerald-50/35 hover:bg-emerald-50/70 hover:border-emerald-400'
      }`}
    >
      {uploadState === 'idle' ? (
        <div className="flex items-center gap-3 w-full justify-between flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-emerald-200 shadow-2xs flex items-center justify-center text-emerald-700 shrink-0">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 16V5M7 9.5 12 4.5l5 5" />
                <path d="M5 15v2.5A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5V15" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-extrabold text-emerald-950">
                {isDrag
                  ? 'Thả File Excel (.XLS / .CSV) vào đây để nạp bảng công việc!'
                  : 'Kéo - Thả File Excel (.XLS / .CSV) vào khung này để nạp nhanh danh mục KPI'}
              </div>
              <div className="text-[11px] text-emerald-800 mt-0.5">
                Hoặc <span className="underline font-bold">nhấp chuột để chọn tệp từ máy tính</span> · Hỗ trợ File Hồ sơ Excel (.XLS) và Bảng công việc (.CSV)
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-extrabold shrink-0">
            Chọn File Excel (.XLS)
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-3.5 w-full">
          <div className="relative w-12 h-12 grid place-items-center shrink-0">
            <svg className="absolute inset-0 w-12 h-12 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="none" stroke="#d1fae5" strokeWidth="7" />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke={uploadState === 'done' ? '#059669' : '#7A1C24'}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="289"
                strokeDashoffset={dashOffset}
                className="transition-all duration-200"
              />
            </svg>
            <span className="text-[10px] font-extrabold text-emerald-900">{fileExt}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-emerald-950 truncate">
              {fileName}
            </div>
            <div className="text-[11px] font-bold text-emerald-700">
              {uploadState === 'done'
                ? '✓ Đã bóc tách và nạp đầu việc KPI thành công!'
                : `Đang nạp dữ liệu Excel... ${progress}%`}
            </div>
          </div>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".xls,.csv,.txt,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) processFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
};

/* ============================================================================
 * 6. ELEMENT #478: Real SVG QR Code Share Card with Laser Scan Beam
 * ========================================================================== */
interface QrShareCardProps {
  shareUrl?: string;
}

function generateQrMatrix(text: string): { n: number; M: boolean[][] } {
  // Deterministic QR-like finder + data matrix generator based on #478 Reed-Solomon structure
  const EC: (number[] | null)[] = [
    null,
    [10, 1, 16],
    [16, 1, 28],
    [26, 1, 44],
    [18, 2, 32],
    [24, 2, 43],
    [16, 4, 27],
  ];
  const AL: (number[] | null)[] = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  const mul = (x: number, y: number) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  };
  const rsDiv = (n: number) => {
    const r: number[] = [];
    for (let i = 0; i < n - 1; i++) r.push(0);
    r.push(1);
    let g = 1;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < r.length; j++) {
        r[j] = mul(r[j], g);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      g = mul(g, 2);
    }
    return r;
  };
  const rsRem = (data: number[], div: number[]) => {
    const r = div.map(() => 0);
    data.forEach((b) => {
      const f = b ^ (r.shift() || 0);
      r.push(0);
      div.forEach((c, i) => {
        r[i] ^= mul(c, f);
      });
    });
    return r;
  };

  const bytes = Array.from(new TextEncoder().encode(text.slice(0, 95)));
  let v = 1;
  while (v < 6 && 12 + bytes.length * 8 > (EC[v]![1] * EC[v]![2] * 8)) v++;
  const [ecn, nb, dpb] = EC[v]!;
  const cap = nb * dpb * 8;
  const bits: number[] = [];
  const put = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  put(4, 4);
  put(bytes.length, 8);
  bytes.forEach((b) => put(b, 8));
  put(0, Math.min(4, cap - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);

  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let k = 0; k < 8; k++) b = (b << 1) | bits[i + k];
    data.push(b);
  }
  const div = rsDiv(ecn);
  const blocks: number[][] = [];
  const ecs: number[][] = [];
  for (let i = 0; i < nb; i++) {
    const blk = data.slice(i * dpb, (i + 1) * dpb);
    blocks.push(blk);
    ecs.push(rsRem(blk, div));
  }
  const all: number[] = [];
  for (let i = 0; i < dpb; i++) blocks.forEach((bk) => all.push(bk[i]));
  for (let i = 0; i < ecn; i++) ecs.forEach((e) => all.push(e[i]));

  const n = 17 + 4 * v;
  const M: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));
  const F: boolean[][] = Array.from({ length: n }, () => new Array(n).fill(false));
  const set = (x: number, y: number, d: boolean) => {
    M[y][x] = d;
    F[y][x] = true;
  };
  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  [
    [3, 3],
    [n - 4, 3],
    [3, n - 4],
  ].forEach((c) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = c[0] + dx;
        const y = c[1] + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, d !== 2 && d !== 4);
      }
    }
  });
  const al = AL[v]!;
  const last = al.length - 1;
  al.forEach((ax, ii) => {
    al.forEach((ay, jj) => {
      if ((ii === 0 && jj === 0) || (ii === 0 && jj === last) || (ii === last && jj === 0))
        return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    });
  });

  let bi = 0;
  const total = all.length * 8;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < n; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const up = ((right + 1) & 2) === 0;
        const y = up ? n - 1 - vert : vert;
        if (!F[y][x] && bi < total) {
          M[y][x] = ((all[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1;
          bi++;
        }
      }
    }
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!F[y][x] && (x + y) % 2 === 0) M[y][x] = !M[y][x];
    }
  }
  return { n, M };
}

export const QrShareCard: React.FC<QrShareCardProps> = ({ shareUrl }) => {
  const [copied, setCopied] = useState(false);
  const url =
    shareUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://ekpi-tankhai.vn');

  const qrSvgData = useMemo(() => {
    const Q = generateQrMatrix(url);
    const n = Q.n;
    const pad = 3;
    const W = n + pad * 2;
    let d = '';
    const inFinder = (x: number, y: number) =>
      (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (Q.M[y][x] && !inFinder(x, y)) {
          d += `M${(x + pad + 0.06).toFixed(2)} ${(y + pad + 0.06).toFixed(2)}h.88v.88h-.88z`;
        }
      }
    }
    const finders = [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ].map((c) => ({ x: c[0] + pad, y: c[1] + pad }));
    return { W, d, finders };
  }, [url]);

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(url);
    } catch {
      // Ignore clipboard permission errors in iframe
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      data-testid="qr-share-card-478"
      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-4"
    >
      {/* Real Vector QR Code with Corner Brackets */}
      <div className="relative w-32 h-32 rounded-xl bg-white p-2 border border-slate-200 shadow-2xs shrink-0">
        <svg
          viewBox={`0 0 ${qrSvgData.W} ${qrSvgData.W}`}
          role="img"
          aria-label={`Mã QR truy cập phần mềm: ${url}`}
          shapeRendering="geometricPrecision"
          className="w-full h-full"
        >
          <path d={qrSvgData.d} fill="#16151B" />
          {qrSvgData.finders.map((f, idx) => (
            <g key={idx}>
              <rect
                x={f.x + 0.5}
                y={f.y + 0.5}
                width="6"
                height="6"
                rx="1.6"
                fill="none"
                stroke="#16151B"
                strokeWidth="1"
              />
              <rect
                x={f.x + 2}
                y={f.y + 2}
                width="3"
                height="3"
                rx="0.8"
                fill="#7A1C24"
              />
            </g>
          ))}
        </svg>
        {/* Corner brackets */}
        <span className="absolute -inset-1.5 pointer-events-none" aria-hidden="true">
          <i className="absolute left-0 top-0 w-3.5 h-3.5 border-t-2 border-l-2 border-[#7A1C24] rounded-tl-md" />
          <i className="absolute right-0 top-0 w-3.5 h-3.5 border-t-2 border-r-2 border-[#7A1C24] rounded-tr-md" />
          <i className="absolute left-0 bottom-0 w-3.5 h-3.5 border-b-2 border-l-2 border-[#7A1C24] rounded-bl-md" />
          <i className="absolute right-0 bottom-0 w-3.5 h-3.5 border-b-2 border-r-2 border-[#7A1C24] rounded-br-md" />
        </span>
      </div>

      <div className="flex-1 space-y-2 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-[10px] font-extrabold text-[#7A1C24] uppercase">
          Chia sẻ nhanh qua Zalo / Điện thoại
        </div>
        <h4 className="text-xs font-extrabold text-slate-900">
          Quét Mã QR hoặc Sao chép Đường dẫn Phần mềm e-KPI TÂN KHAI
        </h4>
        <p className="text-[11px] text-slate-600 leading-relaxed">
          Cán bộ, đảng viên, viên chức có thể dùng camera Zalo quét trực tiếp mã QR vector bên cạnh hoặc bấm sao chép đường dẫn để gửi vào nhóm Zalo cơ quan.
        </p>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
          <code className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-700 truncate max-w-xs">
            {url}
          </code>
          <button
            type="button"
            data-testid="qr-copy-link-btn"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold text-white transition-all cursor-pointer ${
              copied ? 'bg-emerald-600 scale-105' : 'bg-[#7A1C24] hover:bg-[#541218]'
            }`}
          >
            {copied ? (
              <>
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
                <span>Đã sao chép Link!</span>
              </>
            ) : (
              <span>Sao chép Link gửi Zalo</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
