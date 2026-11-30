import React, { useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  Sparkles,
  CalendarRange,
  ChevronDown,
  ChevronUp,
  Save,
  ArrowRight,
  Target,
  Plus,
  Trash2,
  Info,
  Building2,
  Flag,
  Wand2,
} from 'lucide-react';
import {
  formatVnNumber,
  calculateGeneralCriteriaScore,
  getQuarterPeriodLabels,
  type GeneralCriterion,
  type QuarterSummaryRecord,
  type SelfReviewContent,
  type UserProfile,
  type ClassificationLevel,
  type QuarterCode,
  type RemediationCommitmentItem,
  type CriterionRatingLevel,
  type RegulationVersionConfig,
} from '../utils/kpiEngine';
import { SELF_REVIEW_SUGGESTIONS } from '../data/mockKpiData';

interface SelfEvaluationTabProps {
  profile: UserProfile;
  generalCriteria: GeneralCriterion[];
  onUpdateCriterion: (updated: GeneralCriterion) => void;
  quarterRecords: QuarterSummaryRecord[];
  onUpdateQuarterRecord: (updated: QuarterSummaryRecord) => void;
  q4AutoScore: number;
  q4AutoKpiPercent: number;
  q4AutoClassification: ClassificationLevel;
  yearSummary: {
    averageScore: number;
    averageKpiPercent: number;
    excellentQuartersCount: number;
    goodQuartersCount: number;
    completedQuartersCount: number;
    failedQuartersCount: number;
    suggestedYearClassification: ClassificationLevel;
  };
  generalScore: number;
  kpiPillarScore: number;
  totalScore: number;
  selfReview: SelfReviewContent;
  onUpdateSelfReview: (updated: SelfReviewContent) => void;
  remediationPlan: RemediationCommitmentItem[];
  onUpdateRemediationPlan: (updated: RemediationCommitmentItem[]) => void;
  onProceedToForms: () => void;
  unscoredTasksCount?: number;
  onOpenSectorModal?: (tab: 'sector' | 'guide') => void;
  activeRegulation?: RegulationVersionConfig;
}

const CLASSIFICATION_OPTIONS: ClassificationLevel[] = [
  'Hoàn thành xuất sắc nhiệm vụ',
  'Hoàn thành tốt nhiệm vụ',
  'Hoàn thành nhiệm vụ',
  'Không hoàn thành nhiệm vụ',
];

const QUICK_SUGGESTION_CHIPS = {
  govAdvantages: [
    {
      label: '+ Mẫu Chuyên môn & Hoàn thành 100% kế hoạch',
      text: SELF_REVIEW_SUGGESTIONS.advantages[0],
    },
    {
      label: '+ Mẫu Tác phong khoa học & Phối hợp bộ phận',
      text: SELF_REVIEW_SUGGESTIONS.advantages[1],
    },
    {
      label: '+ Mẫu Văn hóa công vụ & Chuyển đổi số',
      text: SELF_REVIEW_SUGGESTIONS.advantages[2],
    },
    {
      label: '+ Mẫu Giáo viên / Viên chức sự nghiệp',
      text: SELF_REVIEW_SUGGESTIONS.advantages[3],
    },
    {
      label: '+ Mẫu Cán bộ Lãnh đạo, quản lý điều hành',
      text: SELF_REVIEW_SUGGESTIONS.advantages[4],
    },
  ],
  partyAdvantages: [
    {
      label: '+ Mẫu Bản lĩnh chính trị & Quy định 37-QĐ/TW (Điều đảng viên không được làm)',
      text: SELF_REVIEW_SUGGESTIONS.partyAdvantages[0],
    },
    {
      label: '+ Mẫu Sinh hoạt Chi bộ, Tự phê bình & Đóng đảng phí',
      text: SELF_REVIEW_SUGGESTIONS.partyAdvantages[1],
    },
    {
      label: '+ Mẫu Giữ mối liên hệ nơi cư trú (Quy định 213-QĐ/TW)',
      text: SELF_REVIEW_SUGGESTIONS.partyAdvantages[2],
    },
    {
      label: '+ Mẫu Cấp ủy / Lãnh đạo chỉ đạo thực hiện Nghị quyết',
      text: SELF_REVIEW_SUGGESTIONS.partyAdvantages[3],
    },
  ],
  limitations: [
    {
      label: '+ Mẫu Hạn chế: Rà soát dự thảo văn bản lúc cao điểm cuối quý',
      text: SELF_REVIEW_SUGGESTIONS.limitations[0],
    },
    {
      label: '+ Mẫu Hạn chế: Đôn đốc số liệu phối hợp giữa các bộ phận',
      text: SELF_REVIEW_SUGGESTIONS.limitations[1],
    },
    {
      label: '+ Mẫu Hạn chế: Đề xuất sáng kiến, giải pháp mới còn thận trọng',
      text: SELF_REVIEW_SUGGESTIONS.limitations[2],
    },
    {
      label: '+ Mẫu Hạn chế Đảng viên: Phát biểu trong sinh hoạt Chi bộ ngoài lĩnh vực phụ trách',
      text: SELF_REVIEW_SUGGESTIONS.partyLimitations[0],
    },
  ],
  remediationResults: [
    {
      label: '+ Mẫu Đã khắc phục triệt để 100% hạn chế kỳ trước',
      text: SELF_REVIEW_SUGGESTIONS.remediationResults[0],
    },
    {
      label: '+ Mẫu Kỳ trước không có khuyết điểm bị kết luận, luôn tự giác hoàn thiện',
      text: SELF_REVIEW_SUGGESTIONS.remediationResults[1],
    },
  ],
  futureDirections: [
    {
      label: '+ Mẫu Phương hướng: Kiểm soát chất lượng hồ sơ & hoàn thành trước hạn',
      text: SELF_REVIEW_SUGGESTIONS.futureDirections[0],
    },
    {
      label: '+ Mẫu Phương hướng: Chuyển đổi số & đăng ký sáng kiến cải tiến',
      text: SELF_REVIEW_SUGGESTIONS.futureDirections[1],
    },
    {
      label: '+ Mẫu Phương hướng Đảng viên: Nâng cao chất lượng sinh hoạt Chi bộ & nêu gương',
      text: SELF_REVIEW_SUGGESTIONS.futureDirections[2],
    },
  ],
};

export const SelfEvaluationTab: React.FC<SelfEvaluationTabProps> = ({
  profile,
  generalCriteria,
  onUpdateCriterion,
  quarterRecords,
  onUpdateQuarterRecord,
  q4AutoScore,
  q4AutoKpiPercent,
  q4AutoClassification,
  yearSummary,
  generalScore,
  kpiPillarScore,
  totalScore,
  selfReview,
  onUpdateSelfReview,
  remediationPlan,
  onUpdateRemediationPlan,
  onProceedToForms,
  unscoredTasksCount = 0,
  activeRegulation,
}) => {
  const [showQuickQuarterInput, setShowQuickQuarterInput] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [newLimitationText, setNewLimitationText] = useState('');
  const [newActionPlan2027, setNewActionPlan2027] = useState('');
  const [newTargetQuarter, setNewTargetQuarter] =
    useState<RemediationCommitmentItem['targetQuarter2027']>('Quý I/2027');
  const [openGuideIds, setOpenGuideIds] = useState<Record<string, boolean>>({});

  const activeTrack = profile.evaluationTrack || 'both';
  const activeRegMode = profile.govRegulationMode || 'custom_agency';
  const customReg = profile.customAgencyRegulation;
  const partyTpl =
    profile.partyTemplateType || (profile.templateType === '02A' ? '02A' : '02B');

  const genMax =
    activeRegMode === 'custom_agency' && customReg?.generalMaxScore
      ? customReg.generalMaxScore
      : activeRegulation?.generalMaxScore ?? 30;
  const kpiMax =
    activeRegMode === 'custom_agency' && customReg?.kpiMaxScore
      ? customReg.kpiMaxScore
      : activeRegulation?.kpiMaxScore ?? 70;
  const evalYear = activeRegulation?.evaluationYear ?? 2026;

  const govLegalTitle =
    activeRegMode === 'custom_agency'
      ? `${customReg?.docNumber || '18/QĐ-UBND'} — ${
          customReg?.title || 'Quy chế đánh giá riêng của Cơ quan / Đơn vị'
        }`
      : activeRegMode === 'nd233_public_service'
      ? 'Nghị định số 233/2026/NĐ-CP ngày 26/6/2026 của Chính phủ'
      : 'Quy chế đánh giá, xếp loại Công chức Hành chính Nhà nước';

  const isSchoolYearCycle =
    profile.evaluationCycleType === 'school_year' ||
    profile.publicServiceSubtype === 'truong_hoc_giao_duc';
  const periodLabels = getQuarterPeriodLabels(
    isSchoolYearCycle ? 'school_year' : 'calendar_year',
    evalYear
  );
  const generalDetail = calculateGeneralCriteriaScore(generalCriteria, genMax);

  const toggleCriterionGuide = (id: string) => {
    setOpenGuideIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const appendTextSmart = (current: string, addition: string) => {
    const trimmedCurrent = (current || '').trim();
    if (!trimmedCurrent) return addition;
    if (trimmedCurrent.includes(addition)) return trimmedCurrent;
    return `${trimmedCurrent}\n- ${addition}`;
  };

  const handleSelectRatingLevel = (
    item: GeneralCriterion,
    level: CriterionRatingLevel
  ) => {
    if (level === 'KPH') {
      onUpdateCriterion({
        ...item,
        ratingLevel: 'KPH',
        passed: true,
        selfScore: 0,
        appraisedScore: 0,
        note: 'KPH — Không phát sinh / Không thuộc nhiệm vụ (Không tính vào mẫu số)',
      });
      return;
    }

    const numericRatio = Number(level);
    const computedScore = Math.round(item.maxScore * numericRatio * 100) / 100;
    onUpdateCriterion({
      ...item,
      ratingLevel: level,
      passed: numericRatio > 0,
      selfScore: computedScore,
      appraisedScore: computedScore,
    });
  };

  const handleQuarterManualChange = (
    quarter: QuarterCode,
    field: 'manualScore' | 'manualKpiPercent' | 'manualClassification',
    value: number | ClassificationLevel
  ) => {
    const existing = quarterRecords.find((r) => r.quarter === quarter);
    if (!existing) return;
    onUpdateQuarterRecord({
      ...existing,
      mode: 'manual',
      [field]: value,
    });
  };

  const handleAutoDraftFullSelfReview = () => {
    const autoReason = `Căn cứ ${govLegalTitle}, tổng điểm tự đánh giá đạt ${formatVnNumber(
      totalScore
    )}/100 điểm (trong đó: Điểm tiêu chí chung đạt ${formatVnNumber(
      generalScore
    )}/${genMax} điểm; Điểm kết quả thực hiện nhiệm vụ KPI đạt ${formatVnNumber(
      kpiPillarScore
    )}/${kpiMax} điểm, tương ứng tỷ lệ hoàn thành ${formatVnNumber(
      q4AutoKpiPercent
    )}%). Đủ điều kiện đề xuất xếp loại Chính quyền: ${
      selfReview.proposedLevel
    }${
      activeTrack !== 'gov_only'
        ? ` và xếp loại Đảng viên: ${
            selfReview.partyProposedLevel || selfReview.proposedLevel
          }.`
        : '.'
    }`;

    onUpdateSelfReview({
      ...selfReview,
      advantages:
        `${SELF_REVIEW_SUGGESTIONS.advantages[0]} Trong kỳ đánh giá đã hoàn thành xuất sắc các nhiệm vụ chuyên môn với tỷ lệ hoàn thành KPI đạt ${formatVnNumber(
          q4AutoKpiPercent
        )}% (quy đổi đạt ${formatVnNumber(kpiPillarScore)}/${kpiMax} điểm). ${
          SELF_REVIEW_SUGGESTIONS.advantages[1]
        }`,
      partyAdvantages:
        `${SELF_REVIEW_SUGGESTIONS.partyAdvantages[0]} ${SELF_REVIEW_SUGGESTIONS.partyAdvantages[1]} ${SELF_REVIEW_SUGGESTIONS.partyAdvantages[2]}`,
      limitations: SELF_REVIEW_SUGGESTIONS.limitations[0],
      partyLimitations: SELF_REVIEW_SUGGESTIONS.partyLimitations[0],
      remediationResults: SELF_REVIEW_SUGGESTIONS.remediationResults[0],
      futureDirections: `${SELF_REVIEW_SUGGESTIONS.futureDirections[0]} ${SELF_REVIEW_SUGGESTIONS.futureDirections[1]}`,
      classificationReason: autoReason,
      govLeaderComment:
        selfReview.govLeaderComment ||
        `Nhất trí với kết quả chấm điểm (${formatVnNumber(
          totalScore
        )}/100 điểm) theo ${
          customReg?.docNumber || 'Quy chế cơ quan'
        } và mức xếp loại bên Chính quyền: ${selfReview.proposedLevel}.`,
      partyBranchComment:
        selfReview.partyBranchComment ||
        `Chi bộ thống nhất với bản tự kiểm điểm Đảng viên (Mẫu ${partyTpl}); đề xuất xếp loại Đảng viên: ${
          selfReview.partyProposedLevel || selfReview.proposedLevel
        }.`,
    });

    setSavedNotice(
      '✨ Đã tự động soạn đầy đủ Bản kiểm điểm Chính quyền & Đảng viên kèm số liệu KPI thực tế!'
    );
    setTimeout(() => setSavedNotice(''), 4000);
  };

  const handleAutoGenerateReason = () => {
    const reasonText = `Căn cứ ${govLegalTitle}, đạt tổng điểm đánh giá là ${formatVnNumber(
      totalScore
    )}/100 điểm (Điểm tiêu chí chung: ${formatVnNumber(
      generalScore
    )}/${genMax} điểm; Điểm KPI thực hiện nhiệm vụ: ${formatVnNumber(
      kpiPillarScore
    )}/${kpiMax} điểm, tỷ lệ hoàn thành ${formatVnNumber(
      q4AutoKpiPercent
    )}%). Đề xuất xếp loại Chính quyền: ${selfReview.proposedLevel}${
      activeTrack !== 'gov_only'
        ? ` · Xếp loại Đảng viên: ${
            selfReview.partyProposedLevel || selfReview.proposedLevel
          }`
        : ''
    }.`;

    onUpdateSelfReview({
      ...selfReview,
      classificationReason: reasonText,
    });
  };

  const handleSaveEvaluation = () => {
    setSavedNotice(
      `✓ Đã lưu toàn bộ kết quả chấm điểm Chính quyền (${formatVnNumber(
        totalScore
      )}/100đ) và Bản kiểm điểm Đảng / Chính quyền.`
    );
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleExtractLimitationTo2027 = () => {
    const extractedItem: RemediationCommitmentItem = {
      id: `REM-2027-0${remediationPlan.length + 1}`,
      limitationGroup: 'Chuyên môn & Tiến độ KPI',
      limitationDescription:
        selfReview.limitations.slice(0, 160) ||
        'Rà soát tiến độ phối hợp liên thông và nâng cao chất lượng thẩm định văn bản lần đầu.',
      actionPlan2027:
        selfReview.futureDirections.slice(0, 160) ||
        'Thực hiện kiểm soát tiến độ hàng tuần và hoàn thành 100% nhiệm vụ trước hạn.',
      targetQuarter2027: 'Quý I/2027',
      supervisor: `${profile.partyBranch || profile.agencyName}`,
      status: 'cam_ket',
    };
    onUpdateRemediationPlan([...remediationPlan, extractedItem]);
    setSavedNotice('✓ Đã trích xuất nội dung hạn chế sang Bảng cam kết khắc phục năm tới.');
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleAddRemediationItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLimitationText.trim() || !newActionPlan2027.trim()) return;
    const item: RemediationCommitmentItem = {
      id: `REM-2027-0${remediationPlan.length + 1}`,
      limitationGroup: 'Chuyên môn & Tiến độ KPI',
      limitationDescription: newLimitationText.trim(),
      actionPlan2027: newActionPlan2027.trim(),
      targetQuarter2027: newTargetQuarter,
      supervisor: `${profile.partyBranch || profile.agencyName}`,
      status: 'cam_ket',
    };
    onUpdateRemediationPlan([...remediationPlan, item]);
    setNewLimitationText('');
    setNewActionPlan2027('');
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="text-xs font-extrabold text-[#7A1C24] uppercase tracking-wider">
            BƯỚC 3 / 4 — TỰ CHẤM ĐIỂM & SOẠN BẢN KIỂM ĐIỂM (CÓ GỢI Ý CÂU VĂN MẪU 1-CLICK)
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Chấm điểm theo Quy chế Cơ quan & Soạn Bản Kiểm điểm (Chính quyền / Đảng)
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Chính quyền chấm riêng theo <strong>{govLegalTitle}</strong>; Đảng chấm riêng theo <strong>Mẫu {partyTpl} (Quy định 366-QĐ/TW)</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="auto-draft-full-review-btn"
            onClick={handleAutoDraftFullSelfReview}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-amber-950 bg-amber-100 border-2 border-amber-400 rounded-lg hover:bg-amber-200 transition-colors cursor-pointer"
          >
            <Wand2 className="w-4 h-4 text-[#7A1C24]" />
            <span>✨ Tự động viết nháp toàn bộ Bản kiểm điểm</span>
          </button>
          <button
            type="button"
            onClick={handleSaveEvaluation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Lưu kết quả</span>
          </button>
          <button
            type="button"
            data-testid="step3-proceed-forms-btn"
            onClick={onProceedToForms}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#7A1C24] rounded-lg hover:bg-[#61151C] transition-colors cursor-pointer"
          >
            <span>Sang Bước 4: Xuất Mẫu Cơ quan & Mẫu Đảng</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Thanh tóm tắt điểm trực tiếp */}
      <div
        data-testid="sticky-eval-summary-bar"
        className="rounded-xl bg-slate-900 text-white px-4 py-3 shadow-sm border border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-md bg-emerald-700 text-white font-bold">
            🏛️ Căn cứ Cơ quan: {customReg?.docNumber || profile.legalBasisDocNumber || 'Quy chế Cơ quan'}
          </span>
          {activeTrack !== 'gov_only' && (
            <span className="px-2.5 py-1 rounded-md bg-[#7A1C24] text-amber-200 font-bold">
              🚩 Bên Đảng: Mẫu {partyTpl} (Quy định 366-QĐ/TW)
            </span>
          )}
          <div className="font-mono font-bold flex flex-wrap items-center gap-2">
            <span>
              Điểm Chung:{' '}
              <strong className="text-amber-300">
                {formatVnNumber(generalScore)}/{genMax}
              </strong>
            </span>
            <span className="text-slate-400">+</span>
            <span>
              Điểm KPI:{' '}
              <strong className="text-emerald-300">
                {formatVnNumber(kpiPillarScore)}/{kpiMax}
              </strong>
            </span>
            <span className="text-slate-400">=</span>
            <span>
              Tổng:{' '}
              <strong className="text-white underline decoration-amber-400">
                {formatVnNumber(totalScore)}/100 điểm
              </strong>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {unscoredTasksCount > 0 ? (
            <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-bold">
              Còn {unscoredTasksCount} công việc ở Bước 2 chưa chấm
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-md bg-emerald-800 text-emerald-200 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Đã chấm đủ tiêu chí & KPI
            </span>
          )}
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-sm font-bold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* KHỐI TÁCH BẠCH RÕ RÀNG: CHÍNH QUYỀN CHẤM CHÍNH QUYỀN — ĐẢNG CHẤM ĐẢNG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* BẢNG 1: CHÍNH QUYỀN / CƠ QUAN CHẤM */}
        <div
          data-testid="gov-evaluation-card"
          className="bg-white rounded-xl border-2 border-emerald-600/80 p-5 space-y-4 shadow-2xs"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                <Building2 className="w-3.5 h-3.5" />
                <span>1. BÊN CHÍNH QUYỀN / CƠ QUAN (CHÍNH QUYỀN CHẤM)</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1">
                Xếp loại Công chức / Viên chức / NLĐ theo Quy chế Cơ quan
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Căn cứ xét: <strong>{govLegalTitle}</strong>
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl font-extrabold font-mono text-emerald-800 tabular-nums">
                {formatVnNumber(totalScore)} / 100
              </div>
              <div className="text-[11px] font-mono text-slate-500">
                Chung: {formatVnNumber(generalScore)}/{genMax} · KPI: {formatVnNumber(kpiPillarScore)}/{kpiMax}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <label
                htmlFor="proposed-classification-select"
                className="block font-bold text-slate-800 mb-1"
              >
                Mức tự nhận xếp loại bên Chính quyền / Cơ quan:
              </label>
              <select
                id="proposed-classification-select"
                data-testid="gov-proposed-level-select"
                value={selfReview.proposedLevel}
                onChange={(e) =>
                  onUpdateSelfReview({
                    ...selfReview,
                    proposedLevel: e.target.value as ClassificationLevel,
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-emerald-950 bg-emerald-50/70 border-2 border-emerald-500 rounded-lg focus:outline-none"
              >
                {CLASSIFICATION_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end space-y-1.5 text-xs">
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={selfReview.hasBreakthroughProduct}
                  onChange={(e) =>
                    onUpdateSelfReview({
                      ...selfReview,
                      hasBreakthroughProduct: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-emerald-700"
                />
                <span>Có sáng kiến / sản phẩm đột phá (Điều kiện xét Xuất sắc)</span>
              </label>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={selfReview.noDisciplinaryViolation}
                  onChange={(e) =>
                    onUpdateSelfReview({
                      ...selfReview,
                      noDisciplinaryViolation: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-emerald-700"
                />
                <span>Không vi phạm kỷ luật, nội quy cơ quan</span>
              </label>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="gov-leader-comment" className="text-xs font-bold text-slate-800">
                Ý kiến nhận xét, đánh giá của Thủ trưởng Cơ quan / Đơn vị (In trên Phiếu Chính quyền):
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateSelfReview({
                    ...selfReview,
                    govLeaderComment: `Thống nhất với kết quả chấm điểm (${formatVnNumber(
                      totalScore
                    )}/100 điểm) theo ${
                      customReg?.docNumber || 'Quy chế cơ quan'
                    }. Xếp loại chất lượng bên Chính quyền: ${selfReview.proposedLevel}.`,
                  })
                }
                className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
              >
                + Điền mẫu nhận xét Thủ trưởng
              </button>
            </div>
            <textarea
              id="gov-leader-comment"
              rows={2}
              value={selfReview.govLeaderComment || ''}
              onChange={(e) =>
                onUpdateSelfReview({ ...selfReview, govLeaderComment: e.target.value })
              }
              placeholder="VD: Nhất trí với kết quả chấm điểm theo Quy chế cơ quan..."
              className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        {/* BẢNG 2: BÊN ĐẢNG — CHI BỘ / ĐẢNG ỦY CHẤM */}
        <div
          data-testid="party-evaluation-card"
          className={`bg-white rounded-xl border-2 p-5 space-y-4 shadow-2xs ${
            activeTrack === 'gov_only'
              ? 'border-slate-200 opacity-75'
              : 'border-[#7A1C24]/80'
          }`}
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-rose-100 text-[#7A1C24] text-xs font-extrabold">
                <Flag className="w-3.5 h-3.5" />
                <span>2. BÊN ĐẢNG — CHI BỘ / ĐẢNG ỦY (ĐẢNG CHẤM ĐẢNG)</span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-1">
                Kiểm điểm & Xếp loại chất lượng Đảng viên (Mẫu {partyTpl})
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {activeTrack === 'gov_only'
                  ? 'Đang chọn chế độ "Chỉ xét Chính quyền" (Có thể bật xét cả Đảng ở Bước 1)'
                  : `Chi bộ: ${profile.partyBranch || 'Chi bộ trực thuộc Đảng bộ Phường Tân Khai'} · Xếp loại độc lập với Chính quyền`}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-extrabold text-[#7A1C24] shrink-0">
              Mẫu {partyTpl}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <label
                htmlFor="party-proposed-classification-select"
                className="block font-bold text-slate-800 mb-1"
              >
                Mức tự nhận xếp loại Đảng viên (Bên Đảng — Mẫu {partyTpl}):
              </label>
              <select
                id="party-proposed-classification-select"
                data-testid="party-proposed-level-select"
                value={selfReview.partyProposedLevel || selfReview.proposedLevel}
                onChange={(e) =>
                  onUpdateSelfReview({
                    ...selfReview,
                    partyProposedLevel: e.target.value as ClassificationLevel,
                  })
                }
                className="w-full px-3 py-2 text-sm font-bold text-[#7A1C24] bg-rose-50/70 border-2 border-[#7A1C24] rounded-lg focus:outline-none"
              >
                {CLASSIFICATION_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-center bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs text-slate-700">
              <div>
                <strong>Lưu ý thực tế:</strong> Mức xếp loại Đảng viên tại Chi bộ và mức xếp loại Chính quyền có thể giống hoặc khác nhau tùy kết quả bỏ phiếu tại Chi bộ và cơ quan.
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="party-branch-comment" className="text-xs font-bold text-slate-800">
                Ý kiến nhận xét của Chi ủy / Chi bộ (In trên Bản kiểm điểm Đảng viên Mẫu {partyTpl}):
              </label>
              <button
                type="button"
                onClick={() =>
                  onUpdateSelfReview({
                    ...selfReview,
                    partyBranchComment: `Chi bộ thống nhất với bản tự kiểm điểm của đồng chí ${
                      profile.fullName || 'Đảng viên'
                    }; đề nghị xếp loại chất lượng Đảng viên: ${
                      selfReview.partyProposedLevel || selfReview.proposedLevel
                    }.`,
                  })
                }
                className="text-xs font-bold text-[#7A1C24] hover:underline cursor-pointer"
              >
                + Điền mẫu nhận xét Chi bộ
              </button>
            </div>
            <textarea
              id="party-branch-comment"
              rows={2}
              value={selfReview.partyBranchComment || ''}
              onChange={(e) =>
                onUpdateSelfReview({ ...selfReview, partyBranchComment: e.target.value })
              }
              placeholder="VD: Chi bộ thống nhất với bản tự kiểm điểm đảng viên..."
              className="w-full p-2.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24]"
            />
          </div>
        </div>
      </div>

      {/* KHUNG CHÍNH: SOẠN BẢN KIỂM ĐIỂM CÁ NHÂN VỚI THƯ VIỆN GỢI Ý CÂU VĂN MẪU 1-CLICK */}
      <div
        data-testid="self-review-suggestions-workspace"
        className="bg-white rounded-xl border-2 border-[#7A1C24]/30 p-5 space-y-5 shadow-2xs"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-extrabold text-[#7A1C24] flex items-center gap-1.5 uppercase">
              <FileCheck2 className="w-4 h-4" />
              <span>SOẠN NỘI DUNG BẢN KIỂM ĐIỂM (CÓ THẺ GỢI Ý CÂU VĂN MẪU ĐỂ BẤM CHÈN NHANH)</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">
              Bấm vào các thẻ gợi ý màu vàng/đỏ dưới mỗi mục để chèn nhanh câu văn mẫu sát thực tế
            </h2>
          </div>

          <button
            type="button"
            onClick={handleAutoDraftFullSelfReview}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold text-white bg-[#7A1C24] rounded-lg hover:bg-[#61151C] shadow-xs cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>✨ Điền tự động toàn bộ các mục theo kết quả KPI</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* MỤC 1: ƯU ĐIỂM VỀ CHUYÊN MÔN & QUY CHẾ CƠ QUAN (CHÍNH QUYỀN) */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-50/80 border border-slate-200">
            <label htmlFor="review-advantages" className="block text-sm font-bold text-slate-900">
              1. Ưu điểm về thực hiện nhiệm vụ chuyên môn, tiến độ KPI & chấp hành quy chế cơ quan:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SUGGESTION_CHIPS.govAdvantages.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`suggest-gov-adv-${idx}`}
                  onClick={() =>
                    onUpdateSelfReview({
                      ...selfReview,
                      advantages: appendTextSmart(selfReview.advantages, chip.text),
                    })
                  }
                  className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-bold transition-colors cursor-pointer text-left"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <textarea
              id="review-advantages"
              rows={4}
              value={selfReview.advantages}
              onChange={(e) =>
                onUpdateSelfReview({ ...selfReview, advantages: e.target.value })
              }
              placeholder="Bấm vào các thẻ gợi ý phía trên để chèn câu văn mẫu hoặc tự nhập..."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 leading-relaxed"
            />
          </div>

          {/* MỤC 2: ƯU ĐIỂM VỀ PHẨM CHẤT CHÍNH TRỊ, ĐẠO ĐỨC, LỐI SỐNG & ĐẢNG VIÊN */}
          <div className="space-y-2 p-4 rounded-xl bg-rose-50/40 border border-rose-200">
            <label htmlFor="review-party-advantages" className="block text-sm font-bold text-slate-900">
              2. Ưu điểm về tư tưởng chính trị, phẩm chất đạo đức, lối sống, nêu gương & sinh hoạt Đảng:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SUGGESTION_CHIPS.partyAdvantages.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`suggest-party-adv-${idx}`}
                  onClick={() =>
                    onUpdateSelfReview({
                      ...selfReview,
                      partyAdvantages: appendTextSmart(
                        selfReview.partyAdvantages || '',
                        chip.text
                      ),
                    })
                  }
                  className="px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold transition-colors cursor-pointer text-left"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <textarea
              id="review-party-advantages"
              rows={4}
              value={selfReview.partyAdvantages || ''}
              onChange={(e) =>
                onUpdateSelfReview({ ...selfReview, partyAdvantages: e.target.value })
              }
              placeholder="Bấm vào các thẻ gợi ý phía trên (Quy định 37-QĐ/TW, Quy định 144, Quy định 213 nơi cư trú...) để chèn nhanh..."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] leading-relaxed"
            />
          </div>

          {/* MỤC 3: HẠN CHẾ, KHUYẾT ĐIỂM VÀ NGUYÊN NHÂN */}
          <div className="space-y-2 p-4 rounded-xl bg-slate-50/80 border border-slate-200">
            <label htmlFor="review-limitations" className="block text-sm font-bold text-slate-900">
              3. Hạn chế, khuyết điểm và nguyên nhân (Chuyên môn & Sinh hoạt Đảng):
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SUGGESTION_CHIPS.limitations.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-testid={`suggest-limitation-${idx}`}
                  onClick={() =>
                    onUpdateSelfReview({
                      ...selfReview,
                      limitations: appendTextSmart(selfReview.limitations, chip.text),
                    })
                  }
                  className="px-2.5 py-1 rounded-md bg-white hover:bg-rose-50 border border-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer text-left"
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <textarea
              id="review-limitations"
              rows={3}
              value={selfReview.limitations}
              onChange={(e) =>
                onUpdateSelfReview({ ...selfReview, limitations: e.target.value })
              }
              placeholder="Bấm thẻ gợi ý câu mẫu hạn chế phía trên hoặc tự nhập..."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] leading-relaxed"
            />
          </div>

          {/* MỤC 4: KẾT QUẢ KHẮC PHỤC HẠN CHẾ KỲ TRƯỚC & PHƯƠNG HƯỚNG NĂM TỚI */}
          <div className="space-y-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200">
            <div className="space-y-1.5">
              <label htmlFor="review-remediation" className="block text-sm font-bold text-slate-900">
                4. Kết quả khắc phục hạn chế đã chỉ ra ở kỳ trước:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SUGGESTION_CHIPS.remediationResults.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onUpdateSelfReview({
                        ...selfReview,
                        remediationResults: appendTextSmart(
                          selfReview.remediationResults,
                          chip.text
                        ),
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-white hover:bg-emerald-50 border border-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer text-left"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <textarea
                id="review-remediation"
                rows={2}
                value={selfReview.remediationResults}
                onChange={(e) =>
                  onUpdateSelfReview({ ...selfReview, remediationResults: e.target.value })
                }
                placeholder="Bấm thẻ gợi ý hoặc nhập kết quả khắc phục hạn chế..."
                className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-future" className="block text-sm font-bold text-slate-900">
                5. Phương hướng, biện pháp khắc phục & cam kết năm tới:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SUGGESTION_CHIPS.futureDirections.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      onUpdateSelfReview({
                        ...selfReview,
                        futureDirections: appendTextSmart(
                          selfReview.futureDirections,
                          chip.text
                        ),
                      })
                    }
                    className="px-2.5 py-1 rounded-md bg-white hover:bg-emerald-50 border border-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer text-left"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <textarea
                id="review-future"
                rows={2}
                value={selfReview.futureDirections}
                onChange={(e) =>
                  onUpdateSelfReview({ ...selfReview, futureDirections: e.target.value })
                }
                placeholder="Bấm thẻ gợi ý phương hướng hoặc tự nhập..."
                className="w-full p-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24]"
              />
            </div>
          </div>
        </div>

        {/* MỤC 6: LÝ DO ĐỀ XUẤT MỨC XẾP LOẠI CUỐI NĂM */}
        <div className="space-y-1.5 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <label htmlFor="review-reason" className="text-sm font-bold text-slate-900">
              6. Tóm tắt số liệu điểm & Lý do tự nhận mức xếp loại:
            </label>
            <button
              type="button"
              onClick={handleAutoGenerateReason}
              className="text-xs font-bold text-[#7A1C24] hover:underline cursor-pointer"
            >
              + Tự động tổng hợp từ điểm số hiện tại
            </button>
          </div>
          <textarea
            id="review-reason"
            rows={2}
            value={selfReview.classificationReason}
            onChange={(e) =>
              onUpdateSelfReview({
                ...selfReview,
                classificationReason: e.target.value,
              })
            }
            placeholder="Bấm 'Tự động tổng hợp từ điểm số hiện tại' để điền lý do chuẩn xác..."
            className="w-full p-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:bg-white focus:border-[#7A1C24]"
          />
        </div>
      </div>

      {/* BẢNG CHẤM NHÓM TIÊU CHÍ CHUNG (30 ĐIỂM HOẶC TỶ TRỌNG THEO QUY CHẾ CƠ QUAN) & TỔNG HỢP 4 QUÝ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <div className="text-xs font-extrabold text-[#7A1C24] uppercase">
                I. BẢNG CHẤM NHÓM TIÊU CHÍ CHUNG (TỐI ĐA {genMax} ĐIỂM — CĂN CỨ: {customReg?.docNumber || 'QUY CHẾ CƠ QUAN'})
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                Phẩm chất chính trị, đạo đức, tác phong lề lối làm việc và kỷ luật công vụ
              </h2>
            </div>
            <div className="text-right font-mono shrink-0">
              <span className="text-xs text-slate-500">Điểm Chung: </span>
              <span
                data-testid="general-criteria-score"
                className="text-lg font-extrabold text-[#7A1C24] tabular-nums"
              >
                {formatVnNumber(generalScore)} / {formatVnNumber(genMax, 2)}
              </span>
            </div>
          </div>

          {generalDetail.kphCount > 0 && (
            <div
              data-testid="kph-normalized-badge"
              className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 text-xs font-bold"
            >
              Đã loại {generalDetail.kphCount} tiêu chí KPH (Không phát sinh) khỏi mẫu số ({formatVnNumber(generalDetail.rawSelfTotal)}/{formatVnNumber(generalDetail.activeMaxTotal)} → Tự quy đổi về thang {genMax} điểm).
            </div>
          )}

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
            {generalCriteria.map((item) => {
              const isGuideOpen = !!openGuideIds[item.id];
              const isKph = item.ratingLevel === 'KPH';
              const currentRatio: CriterionRatingLevel = isKph
                ? 'KPH'
                : !item.passed || item.selfScore === 0
                ? 0
                : item.ratingLevel ??
                  (Math.abs(item.selfScore - item.maxScore) < 0.01
                    ? 1
                    : Math.abs(item.selfScore - item.maxScore * 0.75) < 0.26
                    ? 0.75
                    : Math.abs(item.selfScore - item.maxScore * 0.5) < 0.26
                    ? 0.5
                    : 0.25);

              return (
                <div
                  key={item.id}
                  className="p-3.5 hover:bg-slate-50/70 transition-colors space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#7A1C24]">{item.group}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid={`toggle-guide-${item.code}`}
                        onClick={() => toggleCriterionGuide(item.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold hover:bg-amber-100 cursor-pointer"
                      >
                        <Info className="w-3 h-3 text-amber-700" />
                        <span>Hướng dẫn</span>
                      </button>
                      <span className="text-xs text-slate-500">
                        Tối đa:{' '}
                        <strong className="font-mono text-slate-900">
                          {formatVnNumber(item.maxScore)}đ
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-slate-900 font-medium">
                    <strong className="font-mono text-[#7A1C24]">{item.code}</strong> {item.title}
                  </div>

                  {isGuideOpen && (
                    <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-slate-700">
                      {item.scoringGuide ||
                        'Đánh giá mức độ chấp hành và kết quả thực hiện thực tế trong kỳ dựa trên hồ sơ minh chứng.'}
                    </div>
                  )}

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {([1, 0.75, 0.5, 0.25, 0, 'KPH'] as CriterionRatingLevel[]).map((lvl) => {
                        const isSelected = String(currentRatio) === String(lvl);
                        const labelText =
                          lvl === 'KPH'
                            ? 'KPH'
                            : lvl === 1
                            ? '100% (Tối đa)'
                            : `${Number(lvl) * 100}%`;

                        return (
                          <button
                            key={String(lvl)}
                            type="button"
                            data-testid={`crit-lvl-${item.code}-${String(lvl)}`}
                            onClick={() => handleSelectRatingLevel(item, lvl)}
                            className={`px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold border transition-all cursor-pointer ${
                              isSelected
                                ? lvl === 'KPH'
                                  ? 'bg-slate-900 text-amber-300 border-slate-900'
                                  : lvl === 0
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-[#7A1C24] text-white border-[#7A1C24]'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            {labelText}
                          </button>
                        );
                      })}
                    </div>

                    {!isKph && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500">Điểm:</span>
                        <input
                          type="number"
                          step="0.25"
                          min={0}
                          max={item.maxScore}
                          disabled={!item.passed}
                          value={item.passed ? item.selfScore : 0}
                          onChange={(e) =>
                            onUpdateCriterion({
                              ...item,
                              selfScore: Math.min(
                                item.maxScore,
                                Math.max(0, Number(e.target.value))
                              ),
                            })
                          }
                          className="w-16 px-2 py-1 text-right font-mono font-bold text-slate-900 border border-slate-300 rounded tabular-nums text-xs"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CỘT PHẢI (5 COLS): TỔNG HỢP 4 QUÝ / NĂM HỌC & CAM KẾT KHẮC PHỤC NĂM TỚI */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card Tổng hợp 4 Quý / 4 Đợt năm học */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
            <div>
              <div className="text-xs font-bold text-[#7A1C24] flex items-center gap-1.5">
                <CalendarRange className="w-3.5 h-3.5" />
                {isSchoolYearCycle
                  ? `TỔNG HỢP 4 ĐỢT TRONG NĂM HỌC ${evalYear - 1}–${evalYear} (GIÁO VIÊN)`
                  : `TỔNG HỢP KẾT QUẢ 4 QUÝ TRONG NĂM ${evalYear}`}
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                Bảng theo dõi điểm từng kỳ & Trung bình cả năm
              </h2>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                    <th className="py-2 px-2.5">Kỳ</th>
                    <th className="py-2 px-2.5 text-right">Điểm (100)</th>
                    <th className="py-2 px-2.5 text-right">% KPI</th>
                    <th className="py-2 px-2.5">Mức xếp loại</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {quarterRecords.map((rec) => {
                    const isQ4 = rec.quarter === 'Q4';
                    const score = isQ4 ? q4AutoScore : rec.manualScore;
                    const kpiPct = isQ4 ? q4AutoKpiPercent : rec.manualKpiPercent;
                    const level = isQ4 ? q4AutoClassification : rec.manualClassification;

                    return (
                      <tr key={rec.quarter} className={isQ4 ? 'bg-emerald-50/50 font-semibold' : ''}>
                        <td className="py-2 px-2.5 font-bold text-slate-900">
                          {periodLabels[rec.quarter].shortLabel}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {formatVnNumber(score)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono text-slate-700 tabular-nums">
                          {formatVnNumber(kpiPct)}%
                        </td>
                        <td className="py-2 px-2.5 text-slate-800 text-xs">{level}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 border-t border-slate-200 font-bold text-slate-900">
                    <td className="py-2.5 px-2.5">Cả năm</td>
                    <td
                      data-testid="year-average-score"
                      className="py-2.5 px-2.5 text-right font-mono text-[#7A1C24] tabular-nums"
                    >
                      {formatVnNumber(yearSummary.averageScore)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-900 tabular-nums">
                      {formatVnNumber(yearSummary.averageKpiPercent)}%
                    </td>
                    <td className="py-2.5 px-2.5 text-[#7A1C24] text-xs">
                      {yearSummary.excellentQuartersCount} kỳ XS · {yearSummary.goodQuartersCount} kỳ Tốt
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="border border-slate-200 rounded-lg bg-slate-50 p-3 space-y-2.5">
              <button
                type="button"
                onClick={() => setShowQuickQuarterInput(!showQuickQuarterInput)}
                className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-800 cursor-pointer"
              >
                <span>+ Sửa nhanh điểm các kỳ trước (Quý I, II, III)</span>
                {showQuickQuarterInput ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showQuickQuarterInput && (
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  {quarterRecords
                    .filter((r) => r.quarter !== 'Q4')
                    .map((rec) => (
                      <div
                        key={rec.quarter}
                        className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded border border-slate-200 text-xs"
                      >
                        <div className="col-span-3 font-bold text-slate-800">
                          {periodLabels[rec.quarter].shortLabel}
                        </div>
                        <div className="col-span-4">
                          <input
                            type="number"
                            step="0.1"
                            min={0}
                            max={100}
                            value={rec.manualScore}
                            onChange={(e) =>
                              handleQuarterManualChange(
                                rec.quarter,
                                'manualScore',
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-2 py-1 border border-slate-300 rounded font-mono font-bold"
                            title="Điểm tổng thang 100"
                          />
                        </div>
                        <div className="col-span-5">
                          <select
                            value={rec.manualClassification}
                            onChange={(e) =>
                              handleQuarterManualChange(
                                rec.quarter,
                                'manualClassification',
                                e.target.value as ClassificationLevel
                              )
                            }
                            className="w-full px-1.5 py-1 border border-slate-300 rounded text-xs"
                          >
                            {CLASSIFICATION_OPTIONS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Card Cam kết khắc phục hạn chế năm tới */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#7A1C24] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>KẾ HOẠCH KHẮC PHỤC HẠN CHẾ NĂM TỚI</span>
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                  Cam kết lộ trình khắc phục sau kiểm điểm
                </h2>
              </div>
              <button
                type="button"
                onClick={handleExtractLimitationTo2027}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#7A1C24] bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3 h-3" />
                <span>Lấy từ mục Hạn chế</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                    <th className="py-2 px-2.5">Hạn chế</th>
                    <th className="py-2 px-2.5">Giải pháp khắc phục</th>
                    <th className="py-2 px-2 text-center">Hạn</th>
                    <th className="py-2 px-2 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {remediationPlan.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 px-2.5 text-slate-800">{item.limitationDescription}</td>
                      <td className="py-2 px-2.5 font-semibold text-slate-900">
                        {item.actionPlan2027}
                      </td>
                      <td className="py-2 px-2 text-center font-mono font-bold text-[#7A1C24]">
                        {item.targetQuarter2027}
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRemediationPlan(
                              remediationPlan.filter((r) => r.id !== item.id)
                            )
                          }
                          className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={handleAddRemediationItem}
              className="grid grid-cols-12 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs"
            >
              <input
                type="text"
                value={newLimitationText}
                onChange={(e) => setNewLimitationText(e.target.value)}
                placeholder="Hạn chế cần khắc phục..."
                className="col-span-5 px-2 py-1.5 bg-white border border-slate-300 rounded"
              />
              <input
                type="text"
                value={newActionPlan2027}
                onChange={(e) => setNewActionPlan2027(e.target.value)}
                placeholder="Giải pháp khắc phục..."
                className="col-span-5 px-2 py-1.5 bg-white border border-slate-300 rounded"
              />
              <button
                type="submit"
                className="col-span-2 py-1.5 px-2 font-bold text-white bg-[#7A1C24] rounded hover:bg-[#61151C] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
