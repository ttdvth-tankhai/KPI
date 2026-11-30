import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  CheckSquare,
  FileText,
  UserCheck,
  Briefcase,
  User,
  History,
  Sliders,
  Menu,
  X,
  Users,
  Building2,
  HelpCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateWeightedQuarterKpi,
  calculateGeneralCriteriaScore,
  suggestClassification,
  aggregateFourQuarters,
  exportTasksToCsvString,
  exportFullProfileToExcelXls,
  exportUnitSummaryToExcelXls,
  parseImportedExcelOrCsvFile,
  rolloverTasksToNewPeriod,
  formatVnNumber,
  type UserProfile,
  type KpiTask,
  type GeneralCriterion,
  type QuarterSummaryRecord,
  type QuarterCode,
  type SelfReviewContent,
  type JobPositionTemplate,
  type ApprovalRecord,
  type HistoricalArchiveItem,
  type NotificationRule,
  type UserRole,
  type RemediationCommitmentItem,
  type CollectiveVoteRecord,
  type AllowedFormTab,
  type LegalBasisDocument,
  type RegulationVersionConfig,
} from './utils/kpiEngine';
import {
  INITIAL_USER_PROFILE,
  INITIAL_KPI_TASKS,
  INITIAL_GENERAL_CRITERIA,
  INITIAL_QUARTER_RECORDS,
  INITIAL_SELF_REVIEW,
  INITIAL_JOB_POSITIONS,
  INITIAL_APPROVAL_QUEUE,
  INITIAL_HISTORICAL_ARCHIVE,
  INITIAL_NOTIFICATION_RULES,
  INITIAL_REMEDIATION_COMMITMENTS,
  INITIAL_COLLECTIVE_VOTES,
  INITIAL_LEGAL_BASIS_DOCS,
  INITIAL_REGULATION_VERSIONS,
} from './data/mockKpiData';
import { OverviewTab, type NavTabId } from './components/OverviewTab';
import { PersonalTasksTab } from './components/PersonalTasksTab';
import { SelfEvaluationTab } from './components/SelfEvaluationTab';
import { FormsExportTab } from './components/FormsExportTab';
import { ApprovalsTab } from './components/ApprovalsTab';
import { CollectiveEmulationTab } from './components/CollectiveEmulationTab';
import { JobPositionsTab } from './components/JobPositionsTab';
import { PersonalProfileTab } from './components/PersonalProfileTab';
import { HistoryArchiveTab } from './components/HistoryArchiveTab';
import { AdminPermissionsTab } from './components/AdminPermissionsTab';
import { OfflineIndicator } from './components/DesktopInstallerModal';
import { SectorOnboardingModal } from './components/SectorOnboardingModal';
import { AuthorSecurityModal } from './components/AuthorSecurityModal';
import {
  CommandKSearchButton,
  MorphingExportButton,
  UndoDeletePill,
} from './components/LucianUiWidgets';

const ROLE_LABELS: Record<UserRole, string> = {
  staff: 'Cán bộ / Viên chức / NLĐ',
  manager: 'Trưởng bộ phận / Chi bộ',
  director: 'Thủ trưởng / Lãnh đạo',
  admin: 'Quản trị hệ thống',
};

const STORAGE_KEY = 'ekpi_tankhai_state_v2';

function loadSavedState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed[key] !== undefined ? parsed[key] : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTabId>('overview');
  const [requestedFormDocId, setRequestedFormDocId] = useState<
    AllowedFormTab['id'] | undefined
  >(undefined);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>(() =>
    loadSavedState('currentRole', 'director')
  );

  // Core Application State with localStorage persistence on user's machine
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadSavedState('profile', {
      ...INITIAL_USER_PROFILE,
      contractType: 'Hợp đồng lao động',
    })
  );
  const [tasks, setTasks] = useState<KpiTask[]>(() =>
    loadSavedState('tasks', INITIAL_KPI_TASKS)
  );
  const [generalCriteria, setGeneralCriteria] = useState<GeneralCriterion[]>(() =>
    loadSavedState('generalCriteria', INITIAL_GENERAL_CRITERIA)
  );
  const [quarterRecords, setQuarterRecords] = useState<QuarterSummaryRecord[]>(() =>
    loadSavedState('quarterRecords', INITIAL_QUARTER_RECORDS)
  );
  const [selfReview, setSelfReview] = useState<SelfReviewContent>(() =>
    loadSavedState('selfReview', INITIAL_SELF_REVIEW)
  );
  const [remediationPlan, setRemediationPlan] = useState<RemediationCommitmentItem[]>(() =>
    loadSavedState('remediationPlan', INITIAL_REMEDIATION_COMMITMENTS)
  );
  const [jobPositions, setJobPositions] = useState<JobPositionTemplate[]>(() =>
    loadSavedState('jobPositions', INITIAL_JOB_POSITIONS)
  );
  const [approvals, setApprovals] = useState<ApprovalRecord[]>(() =>
    loadSavedState('approvals', INITIAL_APPROVAL_QUEUE)
  );
  const [collectiveVotes, setCollectiveVotes] = useState<CollectiveVoteRecord[]>(() =>
    loadSavedState('collectiveVotes', INITIAL_COLLECTIVE_VOTES)
  );
  const [archiveItems, setArchiveItems] = useState<HistoricalArchiveItem[]>(() =>
    loadSavedState('archiveItems', INITIAL_HISTORICAL_ARCHIVE)
  );
  const [notificationRules, setNotificationRules] = useState<NotificationRule[]>(() =>
    loadSavedState('notificationRules', INITIAL_NOTIFICATION_RULES)
  );
  const [legalBasisDocs, setLegalBasisDocs] = useState<LegalBasisDocument[]>(() =>
    loadSavedState('legalBasisDocs', INITIAL_LEGAL_BASIS_DOCS)
  );
  const [regulationVersions, setRegulationVersions] = useState<RegulationVersionConfig[]>(
    () => loadSavedState('regulationVersions', INITIAL_REGULATION_VERSIONS)
  );
  const [activeRegulationId, setActiveRegulationId] = useState<string>(() =>
    loadSavedState('activeRegulationId', INITIAL_REGULATION_VERSIONS[0].versionId)
  );

  const [sectorModalOpen, setSectorModalOpen] = useState(false);
  const [sectorModalTab, setSectorModalTab] = useState<'sector' | 'guide'>('sector');
  const [authorSecurityOpen, setAuthorSecurityOpen] = useState(false);
  const [lastDeletedTask, setLastDeletedTask] = useState<KpiTask | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string>(() =>
    new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  );

  const activeRegulation = useMemo(
    () =>
      regulationVersions.find((v) => v.versionId === activeRegulationId) ||
      regulationVersions[0] ||
      INITIAL_REGULATION_VERSIONS[0],
    [regulationVersions, activeRegulationId]
  );

  const handleOpenSectorModal = (tab: 'sector' | 'guide') => {
    setSectorModalTab(tab);
    setSectorModalOpen(true);
  };

  // Auto-save to localStorage whenever state updates
  useEffect(() => {
    try {
      const payload = {
        currentRole,
        profile,
        tasks,
        generalCriteria,
        quarterRecords,
        selfReview,
        remediationPlan,
        jobPositions,
        approvals,
        collectiveVotes,
        archiveItems,
        notificationRules,
        legalBasisDocs,
        regulationVersions,
        activeRegulationId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setLastAutoSaveTime(
        new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch {
      // Ignore quota errors in private browsing
    }
  }, [
    currentRole,
    profile,
    tasks,
    generalCriteria,
    quarterRecords,
    selfReview,
    remediationPlan,
    jobPositions,
    approvals,
    collectiveVotes,
    archiveItems,
    notificationRules,
    legalBasisDocs,
    regulationVersions,
    activeRegulationId,
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4500);
  };

  // Real-time KPI & General Pillar Calculations driven by activeRegulation
  const kpiCalc = useMemo(
    () => calculateWeightedQuarterKpi(tasks, activeRegulation.kpiMaxScore),
    [tasks, activeRegulation.kpiMaxScore]
  );

  const generalCalc = useMemo(
    () =>
      calculateGeneralCriteriaScore(
        generalCriteria,
        activeRegulation.generalMaxScore
      ),
    [generalCriteria, activeRegulation.generalMaxScore]
  );

  const totalScore = useMemo(
    () => Math.round((generalCalc.selfTotal + kpiCalc.kpiPillarScore) * 100) / 100,
    [generalCalc.selfTotal, kpiCalc.kpiPillarScore]
  );

  const suggestedQ4Classification = useMemo(
    () =>
      suggestClassification(
        totalScore,
        kpiCalc.kpiPercentage,
        selfReview.hasBreakthroughProduct,
        selfReview.noDisciplinaryViolation,
        {
          excellent: activeRegulation.thresholdExcellent,
          good: activeRegulation.thresholdGood,
          completed: activeRegulation.thresholdCompleted,
        }
      ),
    [
      totalScore,
      kpiCalc.kpiPercentage,
      selfReview.hasBreakthroughProduct,
      selfReview.noDisciplinaryViolation,
      activeRegulation.thresholdExcellent,
      activeRegulation.thresholdGood,
      activeRegulation.thresholdCompleted,
    ]
  );

  const quarterSummaryList = useMemo(() => {
    return quarterRecords.map((rec) => {
      if (rec.quarter === 'Q4') {
        return {
          quarter: 'Q4' as const,
          score: totalScore,
          kpiPercent: kpiCalc.kpiPercentage,
          classification: suggestedQ4Classification,
        };
      }
      return {
        quarter: rec.quarter,
        score: rec.manualScore,
        kpiPercent: rec.manualKpiPercent,
        classification: rec.manualClassification,
      };
    });
  }, [quarterRecords, totalScore, kpiCalc.kpiPercentage, suggestedQ4Classification]);

  const yearSummary = useMemo(
    () =>
      aggregateFourQuarters(
        quarterSummaryList,
        selfReview.hasBreakthroughProduct,
        selfReview.noDisciplinaryViolation
      ),
    [
      quarterSummaryList,
      selfReview.hasBreakthroughProduct,
      selfReview.noDisciplinaryViolation,
    ]
  );

  const criteriaBreakdown = useMemo(() => {
    if (tasks.length === 0) {
      return { avgA: 0, avgB: 0, avgC: 0, avgD: 0 };
    }
    let sumA = 0;
    let sumB = 0;
    let sumC = 0;
    let sumD = 0;
    for (const t of tasks) {
      sumA += t.criteriaA;
      sumB += t.criteriaB;
      sumC += t.criteriaC;
      sumD += t.criteriaD;
    }
    const n = tasks.length;
    return {
      avgA: Math.round((sumA / n) * 100) / 100,
      avgB: Math.round((sumB / n) * 100) / 100,
      avgC: Math.round((sumC / n) * 100) / 100,
      avgD: Math.round((sumD / n) * 100) / 100,
    };
  }, [tasks]);

  // Handlers
  const handleAddTask = (newTask: KpiTask) => {
    setTasks((prev) => [newTask, ...prev]);
    showToast(`✓ Đã lưu đầu việc "${newTask.title}" và cập nhật điểm KPI tự động.`);
  };

  const handleUpdateTask = (updatedTask: KpiTask) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    showToast(`✓ Đã cập nhật điểm công việc "${updatedTask.title}" vào bộ nhớ máy tính.`);
  };

  const handleDeleteTask = (taskId: string) => {
    const found = tasks.find((t) => t.id === taskId) || null;
    if (found) {
      setLastDeletedTask(found);
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast('✓ Đã xóa đầu việc (Bạn có 5 giây ở góc dưới màn hình để bấm Hoàn tác nếu xóa nhầm).');
  };

  const handleUndoDeleteTask = () => {
    if (!lastDeletedTask) return;
    setTasks((prev) => [lastDeletedTask, ...prev.filter((t) => t.id !== lastDeletedTask.id)]);
    showToast(`✓ Đã hoàn tác khôi phục đầu việc "${lastDeletedTask.title}" thành công!`);
    setLastDeletedTask(null);
  };

  const handleClearAllTasks = () => {
    setTasks([]);
    showToast(
      '✓ Đã xóa trắng bảng công việc. Bạn có thể dán văn bản phân công hoặc thêm đầu việc mới của mình!'
    );
  };

  const handleImportNormTasks = () => {
    const pos = jobPositions.find((p) => p.id === profile.jobPositionId) || jobPositions[0];
    if (!pos || pos.standardNorms.length === 0) return;
    const normToImport = pos.standardNorms[0];
    const importedTask: KpiTask = {
      id: `CV-${activeRegulation.evaluationYear}-0${tasks.length + 1}`,
      title: `${normToImport.taskName} (Theo định mức ${pos.code})`,
      category: 'Nhiệm vụ trọng tâm',
      productName: `${normToImport.qualityRequirement}`,
      unitName: normToImport.unit,
      quarter: 'Q4',
      assignedQty: 1,
      completedQty: 1,
      weight: normToImport.defaultWeight,
      dueDate: `${activeRegulation.evaluationYear}-12-28`,
      completedDate: `${activeRegulation.evaluationYear}-12-26`,
      status: 'completed',
      criteriaA: 1.0,
      criteriaB: 1.0,
      criteriaC: 1.0,
      criteriaD: 1.0,
      evidenceDoc: `${profile.legalBasisDocNumber || 'QĐ-15/QĐ-ĐU'} ngày 26/12/${activeRegulation.evaluationYear}`,
      selfScored: true,
      digitalEvidence: {
        fileName: `Minh_chung_${pos.code}_${activeRegulation.evaluationYear}.pdf`,
        fileSize: '512 KB',
        issuedDate: `${activeRegulation.evaluationYear}-12-26`,
        eOfficeCode: `EOFFICE-TK-${activeRegulation.evaluationYear}-0999`,
        signedAuthority: `${profile.fullName} — ${profile.govRole}`,
        summaryExcerpt: `Hồ sơ minh chứng hoàn thành định mức vị trí việc làm ${pos.title}.`,
        verifiedSignature: true,
      },
    };
    setTasks((prev) => [importedTask, ...prev]);
    showToast(`✓ Đã nạp đầu việc chuẩn từ định mức vị trí "${pos.title}".`);
  };

  const handleExportCsv = () => {
    const csvContent = exportTasksToCsvString(tasks);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eKPI_TanKhai_Bang_Tinh_KPI_${profile.employeeCode}_${activeRegulation.evaluationYear}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      `✓ Đã xuất bảng tính KPI ra file Excel/CSV lưu trên máy tính: eKPI_TanKhai_Bang_Tinh_KPI_${profile.employeeCode}_${activeRegulation.evaluationYear}.csv`
    );
  };

  const handleExportDatabaseJson = () => {
    const excelHtml = exportFullProfileToExcelXls({
      exportedAt: new Date().toISOString(),
      systemVersion: `e-KPI TÂN KHAI (${activeRegulation.versionId})`,
      evaluationYear: activeRegulation.evaluationYear,
      profile,
      tasks,
      generalCriteria,
      quarterRecords,
      selfReview,
      remediationPlan,
      generalScore: generalCalc.selfTotal,
      kpiPillarScore: kpiCalc.kpiPillarScore,
      kpiPercentage: kpiCalc.kpiPercentage,
      totalScore,
      generalMaxScore: activeRegulation.generalMaxScore,
      kpiMaxScore: activeRegulation.kpiMaxScore,
      extraState: {
        currentRole,
        jobPositions,
        approvals,
        collectiveVotes,
        archiveItems,
        notificationRules,
        legalBasisDocs,
        regulationVersions,
        activeRegulationId,
      },
    });
    const blob = new Blob([excelHtml], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eKPI_TanKhai_HoSo_${profile.employeeCode}_Nam_${activeRegulation.evaluationYear}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      `✓ Đã lưu toàn bộ Hồ sơ & Bảng điểm ra File Excel (.XLS) trên máy tính: eKPI_TanKhai_HoSo_${profile.employeeCode}_Nam_${activeRegulation.evaluationYear}.xls (Mở trực tiếp bằng Microsoft Excel hoặc gửi qua Zalo)`
    );
  };

  const handleImportDatabaseJson = (fileText: string) => {
    try {
      const result = parseImportedExcelOrCsvFile(fileText);
      const parsed = result.fullPayload;
      if (parsed) {
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.tasks) setTasks(parsed.tasks);
        if (parsed.generalCriteria) setGeneralCriteria(parsed.generalCriteria);
        if (parsed.quarterRecords) setQuarterRecords(parsed.quarterRecords);
        if (parsed.selfReview) setSelfReview(parsed.selfReview);
        if (parsed.remediationPlan) setRemediationPlan(parsed.remediationPlan);
        const extra = (parsed.extraState || parsed) as Record<string, any>;
        if (extra.jobPositions) setJobPositions(extra.jobPositions);
        if (extra.approvals) setApprovals(extra.approvals);
        if (extra.collectiveVotes) setCollectiveVotes(extra.collectiveVotes);
        if (extra.archiveItems) setArchiveItems(extra.archiveItems);
        if (extra.notificationRules) setNotificationRules(extra.notificationRules);
        if (extra.legalBasisDocs) setLegalBasisDocs(extra.legalBasisDocs);
        if (extra.regulationVersions) setRegulationVersions(extra.regulationVersions);
        if (extra.activeRegulationId) setActiveRegulationId(extra.activeRegulationId);
        showToast(
          `✓ Đã mở và nạp toàn bộ Hồ sơ "${parsed.profile?.fullName || ''}" từ File Excel (.XLS) thành công!`
        );
        return;
      }
      if (result.tasks.length > 0) {
        setTasks(result.tasks);
        showToast(
          `✓ Đã nạp ${result.tasks.length} đầu việc KPI từ File Excel (.XLS / .CSV) thành công!`
        );
        return;
      }
      showToast('Không tìm thấy dữ liệu hồ sơ hoặc bảng công việc trong tệp vừa chọn.');
    } catch {
      showToast('Tệp không hợp lệ. Vui lòng chọn đúng File Excel (.XLS / .CSV) xuất từ phần mềm.');
    }
  };

  const handleImportTasksFromFile = (fileText: string) => {
    const result = parseImportedExcelOrCsvFile(fileText);
    if (result.tasks.length > 0) {
      setTasks(result.tasks);
      showToast(
        `✓ Đã nạp ${result.tasks.length} đầu việc KPI từ File Excel (.XLS / .CSV) vào Bảng chấm điểm!`
      );
    } else {
      showToast('Không tìm thấy dòng công việc nào trong file Excel/CSV vừa chọn.');
    }
  };

  const handleRolloverTasksToPeriod = (targetQuarter: QuarterCode, targetYear: number) => {
    const rolled = rolloverTasksToNewPeriod(tasks, targetQuarter, targetYear);
    setTasks(rolled);
    showToast(
      `✓ Đã sao chép ${rolled.length} đầu việc thường xuyên sang kỳ ${targetQuarter}/${targetYear} và đặt lại điểm mặc định (1,00)!`
    );
  };

  const handleSyncMyProfileToUnit = () => {
    const myRecord: ApprovalRecord = {
      id: `APR-${profile.employeeCode}`,
      employeeCode: profile.employeeCode,
      fullName: profile.fullName,
      department: profile.department,
      position: profile.govRole,
      templateType: profile.templateType,
      hasConcurrentRole: profile.hasConcurrentRole,
      period: String(activeRegulation.evaluationYear),
      selfGeneralScore: generalCalc.selfTotal,
      selfKpiScore: kpiCalc.kpiPillarScore,
      selfTotalScore: totalScore,
      kpiPercent: kpiCalc.kpiPercentage,
      appraisedGeneralScore: generalCalc.selfTotal,
      appraisedKpiScore: kpiCalc.kpiPillarScore,
      appraisedTotalScore: totalScore,
      proposedClassification: selfReview.proposedLevel,
      approvedClassification: selfReview.proposedLevel,
      status: 'approved',
      submittedAt: new Date().toISOString().slice(0, 10),
      managerComment: 'Đã tổng hợp từ hồ sơ cá nhân.',
      directorComment: 'Thống nhất kết quả tự đánh giá.',
      hasRecognizedInitiative: selfReview.hasBreakthroughProduct,
    };
    setApprovals((prev) => [
      myRecord,
      ...prev.filter(
        (a) => a.employeeCode !== profile.employeeCode && a.fullName !== profile.fullName
      ),
    ]);
  };

  const handleMergeMultipleExcelFiles = (fileContents: string[]) => {
    const newRecords: ApprovalRecord[] = [];
    fileContents.forEach((content, idx) => {
      const parsed = parseImportedExcelOrCsvFile(content);
      if (parsed.fullPayload && parsed.fullPayload.profile) {
        const p = parsed.fullPayload.profile;
        const fp = parsed.fullPayload;
        newRecords.push({
          id: `APR-XLS-${p.employeeCode || idx}-${Date.now()}`,
          employeeCode: p.employeeCode || `CB-XLS-${idx + 1}`,
          fullName: p.fullName,
          department: p.department,
          position: p.govRole,
          templateType: p.templateType,
          hasConcurrentRole: p.hasConcurrentRole,
          period: String(fp.evaluationYear || activeRegulation.evaluationYear),
          selfGeneralScore: Number(fp.generalScore) || 27,
          selfKpiScore: Number(fp.kpiPillarScore) || 64,
          selfTotalScore: Number(fp.totalScore) || 91,
          kpiPercent: Number(fp.kpiPercentage) || 91.5,
          appraisedGeneralScore: Number(fp.generalScore) || 27,
          appraisedKpiScore: Number(fp.kpiPillarScore) || 64,
          appraisedTotalScore: Number(fp.totalScore) || 91,
          proposedClassification:
            fp.selfReview?.proposedLevel || 'Hoàn thành tốt nhiệm vụ',
          approvedClassification:
            fp.selfReview?.proposedLevel || 'Hoàn thành tốt nhiệm vụ',
          status: 'approved',
          submittedAt: new Date().toISOString().slice(0, 10),
          managerComment: 'Đã gộp từ File Excel (.XLS) cá nhân.',
          directorComment: 'Đã tổng hợp vào danh sách đơn vị.',
          hasRecognizedInitiative: !!fp.selfReview?.hasBreakthroughProduct,
        });
      }
    });

    if (newRecords.length > 0) {
      setApprovals((prev) => {
        const incomingCodes = new Set(newRecords.map((r) => r.employeeCode));
        const incomingNames = new Set(newRecords.map((r) => r.fullName));
        return [
          ...newRecords,
          ...prev.filter(
            (a) => !incomingCodes.has(a.employeeCode) && !incomingNames.has(a.fullName)
          ),
        ];
      });
      showToast(
        `✓ Đã gộp thành công ${newRecords.length} Hồ sơ File Excel (.XLS) cá nhân vào Bảng tổng hợp đơn vị!`
      );
    } else {
      showToast(
        'Không tìm thấy thông tin Hồ sơ cá nhân trong file vừa chọn. Hãy chọn các File Excel (.XLS) được xuất từ nút "Lưu Hồ sơ ra Excel (.XLS)".'
      );
    }
  };

  const handleExportUnitSummaryExcel = () => {
    const xlsContent = exportUnitSummaryToExcelXls(
      approvals,
      activeRegulation.evaluationYear,
      profile.agencyName
    );
    const blob = new Blob([xlsContent], {
      type: 'application/vnd.ms-excel;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bang_Tong_Hop_Xep_Loai_Don_Vi_Nam_${activeRegulation.evaluationYear}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(
      `✓ Đã xuất Bảng Tổng hợp Xếp loại Toàn Đơn vị (${approvals.length} người) ra File Excel (.XLS)!`
    );
  };

  const handleArchiveCurrentYear = () => {
    const targetYear = activeRegulation.evaluationYear;
    if (archiveItems.some((i) => i.year === targetYear)) {
      showToast(`Hồ sơ năm ${targetYear} đã có trong Kho lưu trữ lịch sử.`);
      return;
    }
    const newArchive: HistoricalArchiveItem = {
      id: `ARC-${targetYear}-${Date.now()}`,
      year: targetYear,
      periodLabel: `Cả năm ${targetYear} (${activeRegulation.versionId} · Tỷ lệ ${activeRegulation.generalMaxScore}/${activeRegulation.kpiMaxScore})`,
      fullName: profile.fullName,
      position: profile.govRole,
      department: profile.department,
      templateType: profile.templateType,
      generalScore: generalCalc.selfTotal,
      kpiScore: kpiCalc.kpiPillarScore,
      totalScore,
      kpiPercent: kpiCalc.kpiPercentage,
      finalClassification: selfReview.proposedLevel,
      approverName: 'Lãnh đạo đơn vị phê duyệt',
      archivedDate: `${targetYear}-12-26`,
      digitalSignatureHash: `SHA256-${targetYear}-TANKHAI-VGCA`,
    };
    setArchiveItems((prev) => [newArchive, ...prev]);
    showToast(`✓ Đã đóng băng và lưu trữ hồ sơ năm ${targetYear} vào Kho lưu trữ lịch sử!`);
  };

  const handleCreateNewYearVersion = (
    newVersion: RegulationVersionConfig,
    freezeOldYear: boolean
  ) => {
    if (freezeOldYear) {
      handleArchiveCurrentYear();
    }
    setRegulationVersions((prev) => [
      newVersion,
      ...prev.filter((v) => v.versionId !== newVersion.versionId),
    ]);
    setActiveRegulationId(newVersion.versionId);
    showToast(
      `✓ Đã kích hoạt Phiên bản Quy định mới ${newVersion.versionId} (Năm ${newVersion.evaluationYear})!`
    );
  };

  // Ordered Step-by-Step Navigation Groups (Point 2)
  const navGroups: {
    groupTitle: string;
    items: { id: NavTabId; label: string; icon: React.ReactNode; badge?: string }[];
  }[] = [
    {
      groupTitle: 'QUY TRÌNH ĐÁNH GIÁ 4 BƯỚC',
      items: [
        {
          id: 'profile',
          label: 'Bước 1. Hồ sơ & Quy chế',
          icon: <User className="w-4 h-4" />,
          badge: profile.contractType?.includes('Hợp đồng lao động')
            ? 'HĐLĐ'
            : `Mẫu ${profile.templateType}`,
        },
        {
          id: 'tasks',
          label: 'Bước 2. Văn bản giao việc & KPI',
          icon: <ClipboardList className="w-4 h-4" />,
          badge: `${tasks.length} việc`,
        },
        {
          id: 'self_eval',
          label: 'Bước 3. Tự đánh giá & Kiểm điểm',
          icon: <CheckSquare className="w-4 h-4" />,
          badge: `${formatVnNumber(totalScore, 0)}đ`,
        },
        {
          id: 'forms',
          label: 'Bước 4. Xuất Mẫu biểu & In A4',
          icon: <FileText className="w-4 h-4" />,
          badge: `Mẫu ${profile.templateType}`,
        },
      ],
    },
    {
      groupTitle: 'THEO DÕI & TỔNG HỢP ĐƠN VỊ',
      items: [
        {
          id: 'overview',
          label: 'Tổng quan & Bảng tiến độ',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: 'positions',
          label: 'Định mức Vị trí việc làm',
          icon: <Briefcase className="w-4 h-4" />,
        },
        {
          id: 'collective',
          label: 'Tổng hợp Excel Đơn vị & Thi đua',
          icon: <Users className="w-4 h-4" />,
          badge: `${activeRegulation.maxExcellenceQuotaPercent}% XS`,
        },
        {
          id: 'approvals',
          label: 'Sổ Theo dõi Thẩm định & Ý kiến',
          icon: <UserCheck className="w-4 h-4" />,
          badge: `${approvals.length}`,
        },
      ],
    },
    {
      groupTitle: 'LƯU TRỮ & CẤU HÌNH NĂM MỚI',
      items: [
        {
          id: 'history',
          label: 'Kho lưu trữ qua các năm',
          icon: <History className="w-4 h-4" />,
          badge: `${archiveItems.length} năm`,
        },
        {
          id: 'admin',
          label: 'Phiên bản Quy định Năm & CSDL',
          icon: <Sliders className="w-4 h-4" />,
          badge: activeRegulation.versionId,
        },
      ],
    },
  ];

  const activeTabTitle: Record<NavTabId, string> = {
    profile: 'Bước 1: Thiết lập Hồ sơ cá nhân, Loại hình Hợp đồng & Quy chế Đơn vị',
    tasks: 'Bước 2: Văn bản Căn cứ Phân công Nhiệm vụ & Bảng Chấm điểm KPI (Mẫu 05)',
    self_eval: `Bước 3: Tự đánh giá (${activeRegulation.generalMaxScore}/${activeRegulation.kpiMaxScore}đ), Tổng hợp 4 Quý & Kiểm điểm`,
    forms: `Bước 4: Xuất Mẫu biểu chuẩn A4 (Mẫu ${profile.templateType}, Mẫu 05 & Phiếu ĐG) — Năm ${activeRegulation.evaluationYear}`,
    overview: `Tổng quan KPI 4 Quý & Kiểm điểm Năm ${activeRegulation.evaluationYear}`,
    positions: 'Danh mục Vị trí việc làm & Định mức chuẩn',
    approvals: 'Sổ Theo dõi Thẩm định, Ý kiến Lãnh đạo & Giải trình 2 chiều',
    collective: `Gộp File Excel (.XLS) Đơn vị, Khống chế ${activeRegulation.maxExcellenceQuotaPercent}% Xuất sắc & Họp Chi bộ`,
    history: 'Kho lưu trữ lịch sử đánh giá nhiều năm',
    admin: `Cấu hình Phiên bản Quy định Năm (${activeRegulation.versionId}) & Sao lưu CSDL`,
  };

  return (
    <div className="h-screen overflow-hidden flex bg-[#F7F4F0] text-slate-900 print:h-auto print:overflow-visible">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden no-print"
        />
      )}

      {/* Left Crimson Administrative Sidebar — Fixed Height, Independent Scroll, Profile Compact at Top (Point 3 & Point 4) */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 h-screen bg-[#541218] text-rose-50 flex flex-col overflow-hidden transition-transform duration-200 shrink-0 no-print ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* 1. Brand Header at Very Top */}
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap">
                e-KPI TÂN KHAI
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[9px] font-extrabold text-amber-200 uppercase">
                TP. Đồng Nai
              </span>
            </div>
            <div className="text-[10px] text-rose-200/80 font-medium mt-0.5">
              Phiên bản {activeRegulation.versionId} · Năm {activeRegulation.evaluationYear}
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden text-rose-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Compact Personal Profile Box moved right to the TOP of Sidebar (Point 3 & Point 4 — No Demo Switcher) */}
        <div className="p-3.5 border-b border-white/10 bg-[#460E13] shrink-0 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-300/40 flex items-center justify-center text-xs font-extrabold text-amber-200 shrink-0">
              {profile.fullName
                .split(' ')
                .slice(-2)
                .map((w) => w[0])
                .join('')}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-white truncate">{profile.fullName}</div>
              <div className="text-[10.5px] text-rose-200/85 truncate">{profile.govRole}</div>
              <div className="text-[10px] text-amber-300 font-mono truncate">
                {profile.contractType || 'Hợp đồng lao động'} · {formatVnNumber(totalScore)}đ
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1.5 border-t border-white/10 text-[10.5px]">
            <span className="text-emerald-300 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Đã lưu máy ({lastAutoSaveTime})
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveTab('profile');
                setMobileSidebarOpen(false);
              }}
              className="text-amber-200 hover:text-white font-bold underline cursor-pointer"
            >
              Sửa hồ sơ →
            </button>
          </div>
        </div>

        {/* 3. Scrollable Step-by-Step Navigation Tabs */}
        <nav
          aria-label="Điều hướng chính"
          className="flex-1 overflow-y-auto p-3 space-y-4"
        >
          {navGroups.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <div className="px-2.5 text-[10px] font-bold tracking-wider text-rose-300/75 uppercase">
                {group.groupTitle}
              </div>
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`nav-${item.id}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#821D26] text-white shadow-xs border border-white/15'
                        : 'text-rose-100/85 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-mono text-amber-200 shrink-0 ml-1">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* 4. Compact Security & Author Footer at Bottom of Sidebar (Dev by TQD) */}
        <div className="px-3.5 py-2.5 border-t border-white/10 bg-[#3B0B10] text-[10.5px] text-rose-200/90 flex items-center justify-between gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 truncate font-semibold text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            Bảo mật Cục bộ 100%
          </span>
          <button
            type="button"
            data-testid="sidebar-author-security-btn"
            onClick={() => setAuthorSecurityOpen(true)}
            className="text-amber-300 hover:text-white font-extrabold underline shrink-0 cursor-pointer"
          >
            Dev by TQD
          </button>
        </div>
      </aside>

      {/* Main Content Area — Fixed Header + Independently Scrollable Content Viewport (Point 3) */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden print:h-auto print:overflow-visible">
        {/* Top Workspace Header */}
        <header className="bg-white border-b border-slate-200/90 px-4 sm:px-8 py-3 flex items-center justify-between gap-4 shrink-0 no-print">
          {/* Left Zone: Mobile toggle + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span className="font-semibold text-slate-700 whitespace-nowrap">
                {profile.agencyName}
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-bold text-[#7A1C24] truncate">
                {activeTabTitle[activeTab]}
              </span>
            </div>
          </div>

          {/* Right Zone: Primary action buttons + Command-K Search + Morphing Excel Export */}
          <div className="flex items-center gap-2 shrink-0">
            <CommandKSearchButton
              tasks={tasks}
              templateType={profile.templateType}
              onNavigateTab={setActiveTab}
              onExportExcel={handleExportDatabaseJson}
              onOpenSecurityModal={() => setAuthorSecurityOpen(true)}
              onOpenGuideModal={() => handleOpenSectorModal('guide')}
            />
            <MorphingExportButton onClick={handleExportDatabaseJson} />
            <button
              type="button"
              data-testid="topbar-author-security-btn"
              onClick={() => setAuthorSecurityOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Bảo mật & Tác giả (Dev by TQD)</span>
            </button>
            <button
              type="button"
              data-testid="topbar-open-guide-btn"
              onClick={() => handleOpenSectorModal('guide')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>? Hướng dẫn 4 bước</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRequestedFormDocId(profile.templateType);
                setActiveTab('forms');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#7A1C24] rounded-lg hover:bg-[#61151C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              In Mẫu {profile.templateType} & PDF
            </button>
          </div>
        </header>

        {/* Global 3-Sector Quick Switcher + Annual Regulation Version Switcher Bar */}
        <div
          data-testid="global-sector-switcher-bar"
          className="bg-slate-900 text-slate-100 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-800 shrink-0 no-print"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wide">
              Khối cơ quan:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    id: 'party_org',
                    label: '1. Khối Đảng - Đoàn thể',
                  },
                  {
                    id: 'state_admin',
                    label: '2. Khối Hành chính Nhà nước',
                  },
                  {
                    id: 'public_service_center',
                    label: '3. Khối Đơn vị Sự nghiệp công lập (Trường học · Trung tâm · Y tế)',
                  },
                ] as const
              ).map((sec) => {
                const isActive = (profile.governanceType || 'party_org') === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    data-testid={`quick-sector-btn-${sec.id}`}
                    onClick={() => {
                      setProfile((prev) => ({
                        ...prev,
                        governanceType: sec.id,
                        contractType:
                          sec.id === 'public_service_center'
                            ? prev.contractType?.includes('Hợp đồng')
                              ? prev.contractType
                              : 'Hợp đồng lao động'
                            : prev.contractType || 'Hợp đồng lao động',
                        legalBasisDocNumber:
                          sec.id === 'public_service_center'
                            ? prev.legalBasisDocNumber?.includes('SNCL') ||
                              prev.legalBasisDocNumber?.includes('TTDVTH')
                              ? prev.legalBasisDocNumber
                              : 'QĐ-108/QĐ-TTDVTH'
                            : sec.id === 'state_admin'
                            ? 'QĐ-89/QĐ-UBND'
                            : 'QĐ-15/QĐ-ĐU',
                      }));
                      showToast(
                        `✓ Đã chuyển và lưu chế độ đánh giá sang: ${sec.label}`
                      );
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#7A1C24] text-amber-200 border border-amber-300/40 shadow-xs'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
              <button
                type="button"
                data-testid="topbar-open-sector-btn"
                onClick={() => handleOpenSectorModal('sector')}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold text-amber-300 hover:text-white bg-slate-800/80 border border-slate-700 cursor-pointer"
              >
                <Building2 className="w-3 h-3" />
                <span>Chi tiết Khối</span>
              </button>
            </div>
          </div>

          {/* Quick Annual Regulation Version Switcher (v2026 / v2027) */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="topbar-regulation-version-select"
              className="text-[11px] font-bold text-amber-300 whitespace-nowrap"
            >
              Quy định Năm:
            </label>
            <select
              id="topbar-regulation-version-select"
              data-testid="topbar-regulation-version-select"
              value={activeRegulation.versionId}
              onChange={(e) => {
                const verId = e.target.value;
                setActiveRegulationId(verId);
                const found = regulationVersions.find((v) => v.versionId === verId);
                if (found) {
                  showToast(
                    `✓ Đã áp dụng ${found.versionName} (Tỷ trọng ${found.generalMaxScore}/${found.kpiMaxScore} điểm)`
                  );
                }
              }}
              className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-bold text-white focus:outline-none cursor-pointer"
            >
              {regulationVersions.map((ver) => (
                <option key={ver.versionId} value={ver.versionId}>
                  {ver.versionId} · Năm {ver.evaluationYear} ({ver.generalMaxScore}/
                  {ver.kpiMaxScore}đ — {ver.partyRegulationTitle})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className="text-[11px] font-bold text-amber-300 hover:text-white underline whitespace-nowrap cursor-pointer"
            >
              Tùy chỉnh Năm sau →
            </button>
          </div>
        </div>

        {/* Floating + Inline Global Save Toast Feedback (Point 1) */}
        {toastMsg && (
          <div
            data-testid="global-save-toast"
            className="mx-4 sm:mx-8 mt-3 p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-xs font-bold text-emerald-950 flex items-center justify-between shadow-sm shrink-0 no-print"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{toastMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastMsg('')}
              className="text-emerald-700 hover:text-emerald-950 font-bold ml-4 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Active View Viewport — ONLY this area scrolls on mouse wheel (Point 3) */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 print:overflow-visible flex flex-col justify-between">
          <div className="max-w-7xl w-full mx-auto space-y-5">
            {/* Interactive 4-Step Workflow Progress Bar (Streamlines 4-Step Process from Any Screen) */}
            <div
              data-testid="workflow-4step-stepper"
              className="bg-white border border-slate-200/90 rounded-xl p-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2 no-print"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1">
                {(
                  [
                    {
                      id: 'profile',
                      step: 'Bước 1/4',
                      title: 'Hồ sơ & Quy chế',
                      meta: profile.contractType || 'Hợp đồng lao động',
                    },
                    {
                      id: 'tasks',
                      step: 'Bước 2/4',
                      title: 'Giao việc & KPI (Mẫu 05)',
                      meta: `${tasks.length} đầu việc (${formatVnNumber(kpiCalc.kpiPercentage)}%)`,
                    },
                    {
                      id: 'self_eval',
                      step: 'Bước 3/4',
                      title: 'Tự đánh giá & Kiểm điểm',
                      meta: `${formatVnNumber(totalScore)}/100 điểm`,
                    },
                    {
                      id: 'forms',
                      step: 'Bước 4/4',
                      title: 'Xuất Mẫu A4 & Word (.DOC)',
                      meta: `Mẫu ${profile.templateType} · Mẫu 05`,
                    },
                  ] as const
                ).map((st) => {
                  const isCurrent = activeTab === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      data-testid={`stepper-btn-${st.id}`}
                      onClick={() => setActiveTab(st.id)}
                      className={`text-left px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#7A1C24] text-white border-[#7A1C24] shadow-xs'
                          : 'bg-slate-50/80 hover:bg-rose-50/60 text-slate-800 border-slate-200/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[10px] font-extrabold uppercase ${
                            isCurrent ? 'text-amber-200' : 'text-[#7A1C24]'
                          }`}
                        >
                          {st.step}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold truncate ${
                            isCurrent ? 'text-rose-100' : 'text-slate-500'
                          }`}
                        >
                          {st.meta}
                        </span>
                      </div>
                      <div className="text-xs font-extrabold truncate mt-0.5">{st.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
            {activeTab === 'overview' && (
              <OverviewTab
                profile={profile}
                activeRegulation={activeRegulation}
                tasks={tasks}
                totalScore={totalScore}
                generalScore={generalCalc.selfTotal}
                kpiPillarScore={kpiCalc.kpiPillarScore}
                kpiPercentage={kpiCalc.kpiPercentage}
                totalTasks={kpiCalc.totalTasks}
                completedTasks={kpiCalc.completedTasks}
                selfScoredTasks={kpiCalc.selfScoredTasks}
                onTimeTasks={kpiCalc.onTimeTasks}
                onTimePercent={kpiCalc.onTimePercent}
                suggestedLevel={yearSummary.suggestedYearClassification}
                quarterSummaryList={quarterSummaryList}
                criteriaBreakdown={criteriaBreakdown}
                onNavigate={setActiveTab}
                onExportCsv={handleExportCsv}
              />
            )}

            {activeTab === 'tasks' && (
              <PersonalTasksTab
                tasks={tasks}
                activeRegulation={activeRegulation}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
                onClearAllTasks={handleClearAllTasks}
                onExportCsv={handleExportDatabaseJson}
                onImportNormTasks={handleImportNormTasks}
                onImportTasksFromFile={handleImportTasksFromFile}
                onRolloverTasksToPeriod={handleRolloverTasksToPeriod}
                legalBasisDocs={legalBasisDocs}
                onAddLegalBasisDoc={(newDoc) => {
                  setLegalBasisDocs((prev) => [newDoc, ...prev]);
                  showToast(
                    `✓ Đã lưu văn bản căn cứ "${newDoc.docNumber}" (${newDoc.extractedTasks.length} nhiệm vụ bóc tách) vào máy tính!`
                  );
                }}
                onNavigateNextStep={() => setActiveTab('self_eval')}
              />
            )}

            {activeTab === 'self_eval' && (
              <SelfEvaluationTab
                profile={profile}
                activeRegulation={activeRegulation}
                generalCriteria={generalCriteria}
                onUpdateCriterion={(updated) => {
                  setGeneralCriteria((prev) =>
                    prev.map((c) => (c.id === updated.id ? updated : c))
                  );
                }}
                quarterRecords={quarterRecords}
                onUpdateQuarterRecord={(updated) => {
                  setQuarterRecords((prev) =>
                    prev.map((q) => (q.quarter === updated.quarter ? updated : q))
                  );
                }}
                q4AutoScore={totalScore}
                q4AutoKpiPercent={kpiCalc.kpiPercentage}
                q4AutoClassification={suggestedQ4Classification}
                yearSummary={yearSummary}
                generalScore={generalCalc.selfTotal}
                kpiPillarScore={kpiCalc.kpiPillarScore}
                totalScore={totalScore}
                selfReview={selfReview}
                onUpdateSelfReview={setSelfReview}
                remediationPlan={remediationPlan}
                onUpdateRemediationPlan={setRemediationPlan}
                unscoredTasksCount={Math.max(
                  0,
                  kpiCalc.totalTasks - kpiCalc.selfScoredTasks
                )}
                onOpenSectorModal={handleOpenSectorModal}
                onProceedToForms={() => {
                  setRequestedFormDocId(profile.templateType);
                  setActiveTab('forms');
                }}
              />
            )}

            {activeTab === 'forms' && (
              <FormsExportTab
                profile={profile}
                activeRegulation={activeRegulation}
                tasks={tasks}
                generalCriteria={generalCriteria}
                selfReview={selfReview}
                remediationPlan={remediationPlan}
                collectiveVotes={collectiveVotes}
                initialDocId={requestedFormDocId}
                generalScore={generalCalc.selfTotal}
                kpiPillarScore={kpiCalc.kpiPillarScore}
                kpiPercentage={kpiCalc.kpiPercentage}
                totalScore={totalScore}
                quarterSummaryList={quarterSummaryList}
                yearAverageScore={yearSummary.averageScore}
                onNavigateProfile={() => setActiveTab('profile')}
              />
            )}

            {activeTab === 'approvals' && (
              <ApprovalsTab
                approvals={approvals}
                currentRole={currentRole}
                onUpdateApproval={(updated) => {
                  setApprovals((prev) =>
                    prev.map((a) => (a.id === updated.id ? updated : a))
                  );
                  showToast(
                    `✓ Đã lưu kết quả thẩm định & phê duyệt cho hồ sơ ${updated.fullName}.`
                  );
                }}
                onNavigateCollective={() => setActiveTab('collective')}
              />
            )}

            {activeTab === 'collective' && (
              <CollectiveEmulationTab
                approvals={approvals}
                onUpdateApproval={(updated) =>
                  setApprovals((prev) =>
                    prev.map((a) => (a.id === updated.id ? updated : a))
                  )
                }
                onBatchUpdateApprovals={setApprovals}
                collectiveVotes={collectiveVotes}
                onUpdateVoteRecord={(updated) =>
                  setCollectiveVotes((prev) =>
                    prev.map((v) => (v.id === updated.id ? updated : v))
                  )
                }
                onOpenFormPreview={(docId) => {
                  setRequestedFormDocId(docId);
                  setActiveTab('forms');
                }}
                onSyncMyProfileToUnit={handleSyncMyProfileToUnit}
                onMergeExcelFiles={handleMergeMultipleExcelFiles}
                onExportUnitSummaryExcel={handleExportUnitSummaryExcel}
              />
            )}

            {activeTab === 'positions' && (
              <JobPositionsTab
                jobPositions={jobPositions}
                onUpdateJobPosition={(updated) => {
                  setJobPositions((prev) =>
                    prev.map((p) => (p.id === updated.id ? updated : p))
                  );
                  showToast(`✓ Đã cập nhật định mức vị trí việc làm: ${updated.title}`);
                }}
                onAddJobPosition={(created) => {
                  setJobPositions((prev) => [...prev, created]);
                  showToast(`✓ Đã tạo vị trí việc làm mới: ${created.title}`);
                }}
              />
            )}

            {activeTab === 'profile' && (
              <PersonalProfileTab
                profile={profile}
                jobPositions={jobPositions}
                onUpdateProfile={setProfile}
                onShowToast={showToast}
                onExportBackupFile={handleExportDatabaseJson}
                onImportBackupFile={handleImportDatabaseJson}
                onNavigateNextStep={() => setActiveTab('tasks')}
                onNavigateForms={() => {
                  setRequestedFormDocId(profile.templateType);
                  setActiveTab('forms');
                }}
              />
            )}

            {activeTab === 'history' && (
              <HistoryArchiveTab
                archiveItems={archiveItems}
                profile={profile}
                currentYearScore={totalScore}
                currentYearGeneral={generalCalc.selfTotal}
                currentYearKpi={kpiCalc.kpiPillarScore}
                currentYearKpiPercent={kpiCalc.kpiPercentage}
                currentYearLevel={selfReview.proposedLevel}
                onArchiveCurrentYear={handleArchiveCurrentYear}
              />
            )}

            {activeTab === 'admin' && (
              <AdminPermissionsTab
                currentRole={currentRole}
                onChangeRole={(role) => {
                  setCurrentRole(role);
                  showToast(`✓ Đã chuyển giao diện phân quyền sang cấp: ${ROLE_LABELS[role]}`);
                }}
                notificationRules={notificationRules}
                onUpdateNotificationRule={(updated) =>
                  setNotificationRules((prev) =>
                    prev.map((r) => (r.id === updated.id ? updated : r))
                  )
                }
                onExportDatabaseJson={handleExportDatabaseJson}
                onImportDatabaseJson={handleImportDatabaseJson}
                regulationVersions={regulationVersions}
                activeRegulationId={activeRegulation.versionId}
                onSelectRegulationId={setActiveRegulationId}
                onUpdateRegulationVersion={(updatedVer) => {
                  setRegulationVersions((prev) =>
                    prev.map((v) =>
                      v.versionId === updatedVer.versionId ? updatedVer : v
                    )
                  );
                  showToast(
                    `✓ Đã lưu cập nhật Phiên bản Quy định ${updatedVer.versionId} (Năm ${updatedVer.evaluationYear})!`
                  );
                }}
                onCreateNewYearVersion={handleCreateNewYearVersion}
                generalCriteria={generalCriteria}
                onAddGeneralCriterion={(newCrit) => {
                  setGeneralCriteria((prev) => [...prev, newCrit]);
                  showToast(`✓ Đã thêm tiêu chí "${newCrit.title}" vào Bộ tiêu chí chấm điểm!`);
                }}
                onDeleteGeneralCriterion={(critId) => {
                  setGeneralCriteria((prev) => prev.filter((c) => c.id !== critId));
                  showToast('✓ Đã xóa tiêu chí và tự động quy đổi lại mẫu số điểm.');
                }}
              />
            )}
          </div>

          {/* Official Bottom Workspace Footer (Dev by TQD & Zero-Server Security Badge) */}
          <footer
            data-testid="app-footer-tqd"
            className="max-w-7xl w-full mx-auto mt-8 pt-4 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 no-print"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-[#7A1C24]">e-KPI TÂN KHAI</span>
              <span>·</span>
              <span>
                Hệ thống Đánh giá, Xếp loại Chất lượng & Kiểm điểm Liên thông — Phường Tân Khai, TP. Đồng Nai
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Bảo mật Cục bộ 100% (Zero-Server · NĐ 13/2023/NĐ-CP)
              </span>
              <button
                type="button"
                data-testid="footer-dev-by-tqd-btn"
                onClick={() => setAuthorSecurityOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#541218] text-amber-200 hover:bg-[#7A1C24] hover:text-white text-[11px] font-extrabold transition-colors cursor-pointer"
              >
                <span>Dev by TQD</span>
                <span className="text-[10px] text-rose-200 font-normal">
                  (Bản quyền & Chính sách Bảo mật)
                </span>
              </button>
            </div>
          </footer>
        </main>
      </div>

      {/* Sector Selection & 4-Step Guide Modal */}
      <SectorOnboardingModal
        isOpen={sectorModalOpen}
        initialTab={sectorModalTab}
        profile={profile}
        onUpdateProfile={setProfile}
        onClose={() => setSectorModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Author, Initiative Profile, License & Security Policy Modal (Dev by TQD) */}
      <AuthorSecurityModal
        isOpen={authorSecurityOpen}
        onClose={() => setAuthorSecurityOpen(false)}
        versionId={activeRegulation.versionId}
        evaluationYear={activeRegulation.evaluationYear}
      />

      {/* Element #470: 5-Second Countdown Ring Undo Pill when a KPI Task is deleted */}
      <UndoDeletePill
        deletedTaskTitle={lastDeletedTask?.title || null}
        onUndo={handleUndoDeleteTask}
        onExpire={() => setLastDeletedTask(null)}
      />

      {/* Offline Status Banner */}
      <OfflineIndicator />
    </div>
  );
}
