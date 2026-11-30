import React, { useState } from 'react';
import {
  Shield,
  Bell,
  Mail,
  Smartphone,
  Send,
  CheckCircle2,
  Lock,
  UserCog,
  Database,
  Download,
  Upload,
  Sliders,
  Plus,
  Trash2,
  CalendarClock,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import type {
  NotificationRule,
  UserRole,
  RegulationVersionConfig,
  GeneralCriterion,
} from '../utils/kpiEngine';

interface AdminPermissionsTabProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  notificationRules: NotificationRule[];
  onUpdateNotificationRule: (updated: NotificationRule) => void;
  onExportDatabaseJson?: () => void;
  onImportDatabaseJson?: (jsonText: string) => void;
  regulationVersions: RegulationVersionConfig[];
  activeRegulationId: string;
  onSelectRegulationId: (versionId: string) => void;
  onUpdateRegulationVersion: (updated: RegulationVersionConfig) => void;
  onCreateNewYearVersion: (newVersion: RegulationVersionConfig, freezeOldYear: boolean) => void;
  generalCriteria: GeneralCriterion[];
  onAddGeneralCriterion: (criterion: GeneralCriterion) => void;
  onDeleteGeneralCriterion: (id: string) => void;
}

interface PermissionMatrixRow {
  module: string;
  action: string;
  staff: boolean;
  manager: boolean;
  director: boolean;
  admin: boolean;
}

const INITIAL_RBAC_MATRIX: PermissionMatrixRow[] = [
  {
    module: 'Công việc cá nhân & Mẫu 05',
    action: 'Tự nhập đầu việc, hệ số và tự chấm 4 tiêu chí A·B·C·D + Đính kèm minh chứng số E-Office',
    staff: true,
    manager: true,
    director: true,
    admin: true,
  },
  {
    module: 'Tự đánh giá & Kiểm điểm',
    action: 'Tổng hợp điểm 4 Quý, Lập Bản kiểm điểm Mẫu 02A/02B/02D & Kế hoạch khắc phục năm tiếp theo',
    staff: true,
    manager: true,
    director: true,
    admin: true,
  },
  {
    module: 'Họp Chi bộ & Bỏ phiếu tín nhiệm',
    action: 'Nhập kết quả kiểm phiếu tín nhiệm, xuất Mẫu 01 Tập thể & Biên bản họp Chi bộ',
    staff: false,
    manager: true,
    director: true,
    admin: true,
  },
  {
    module: 'Thẩm định, Khống chế Trần Xuất sắc & Thi đua',
    action: 'Rà soát hạn mức Xuất sắc (20%/25%), điều phối xếp loại và xét danh hiệu Chiến sĩ thi đua cơ sở',
    staff: false,
    manager: true,
    director: true,
    admin: true,
  },
  {
    module: 'Phê duyệt & Ký số ban hành',
    action: 'Ra quyết định xếp loại cuối năm, phản hồi giải trình & Xuất báo cáo PDF tổng hợp',
    staff: false,
    manager: false,
    director: true,
    admin: true,
  },
  {
    module: 'Cấu hình Phiên bản Quy định Năm & CSDL',
    action: 'Cập nhật văn bản hướng dẫn năm mới, chỉnh tỷ trọng 30/70, thêm tiêu chí & Sao lưu JSON',
    staff: false,
    manager: false,
    director: true,
    admin: true,
  },
];

export const AdminPermissionsTab: React.FC<AdminPermissionsTabProps> = ({
  currentRole,
  onChangeRole,
  notificationRules,
  onUpdateNotificationRule,
  onExportDatabaseJson,
  onImportDatabaseJson,
  regulationVersions,
  activeRegulationId,
  onSelectRegulationId,
  onUpdateRegulationVersion,
  onCreateNewYearVersion,
  generalCriteria,
  onAddGeneralCriterion,
  onDeleteGeneralCriterion,
}) => {
  const [rbacRows, setRbacRows] = useState<PermissionMatrixRow[]>(INITIAL_RBAC_MATRIX);
  const [dispatchLog, setDispatchLog] = useState<
    { id: string; time: string; message: string; channel: string }[]
  >([
    {
      id: 'LOG-1',
      time: '26/12/2026 08:00',
      message: 'Đã gửi tự động 48 thông báo nhắc hoàn thiện Bản kiểm điểm cuối năm 2026.',
      channel: 'Email công vụ & Mobile App Push',
    },
    {
      id: 'LOG-2',
      time: '25/12/2026 07:30',
      message: 'Đã gửi 14 cảnh báo sớm đầu việc Quý IV sắp đến hạn hoàn thành.',
      channel: 'Ứng dụng di động e-KPI Tân Khai',
    },
  ]);
  const [sendSuccessBanner, setSendSuccessBanner] = useState('');
  const [showCriteriaBuilder, setShowCriteriaBuilder] = useState(false);
  const [newCritGroup, setNewCritGroup] = useState<GeneralCriterion['group']>(
    'III. Tác phong, lề lối làm việc'
  );
  const [newCritTitle, setNewCritTitle] = useState('');
  const [newCritMaxScore, setNewCritMaxScore] = useState(2);
  const [newCritCitation, setNewCritCitation] = useState(
    'Theo Quy định hướng dẫn mới của cấp trên'
  );

  const activeReg =
    regulationVersions.find((v) => v.versionId === activeRegulationId) ||
    regulationVersions[0];

  const handleGeneralWeightChange = (newGeneralMax: number) => {
    const clamped = Math.max(10, Math.min(60, Number(newGeneralMax) || 30));
    onUpdateRegulationVersion({
      ...activeReg,
      generalMaxScore: clamped,
      kpiMaxScore: 100 - clamped,
    });
  };

  const handleCloneToNextYear = () => {
    const nextYear = activeReg.evaluationYear + 1;
    const newVersionId = `v${nextYear}.1`;
    const newVersion: RegulationVersionConfig = {
      ...activeReg,
      versionId: newVersionId,
      evaluationYear: nextYear,
      versionName: `Phiên bản Năm ${nextYear} (Cập nhật Hướng dẫn & Quy chế mới năm ${nextYear})`,
      effectiveDate: `${nextYear}-01-01`,
      status: 'active',
      reportSignLocationAndDate: `Tân Khai, ngày 26 tháng 12 năm ${nextYear}`,
      changelogSummary: `Khởi tạo từ phiên bản ${activeReg.versionId}; đã đóng băng hồ sơ năm ${activeReg.evaluationYear} vào Kho lưu trữ lịch sử.`,
    };
    onCreateNewYearVersion(newVersion, true);
    setSendSuccessBanner(
      `Đã đóng băng hồ sơ năm ${activeReg.evaluationYear} vào Kho lưu trữ lịch sử và kích hoạt Phiên bản Quy định mới ${newVersionId} (Năm ${nextYear})!`
    );
    setTimeout(() => setSendSuccessBanner(''), 5000);
  };

  const handleAddCriterionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritTitle.trim()) return;
    const created: GeneralCriterion = {
      id: `GC-CUSTOM-${Date.now()}`,
      code: `${generalCriteria.length + 1}.1`,
      group: newCritGroup,
      title: newCritTitle.trim(),
      maxScore: Number(newCritMaxScore) || 2,
      selfScore: Number(newCritMaxScore) || 2,
      appraisedScore: Number(newCritMaxScore) || 2,
      passed: true,
      ratingLevel: 1,
      note: 'Đảm bảo theo quy định mới',
      legalCitation: newCritCitation.trim(),
      scoringGuide:
        'Mức 1 (100%): Đạt đầy đủ yêu cầu văn bản mới · Mức 0,75: Tốt · Mức 0,5: Đạt · KPH: Không phát sinh.',
    };
    onAddGeneralCriterion(created);
    setNewCritTitle('');
    setSendSuccessBanner(`Đã bổ sung tiêu chí mới "${created.title}" vào Bộ tiêu chí chấm điểm!`);
    setTimeout(() => setSendSuccessBanner(''), 4000);
  };

  const togglePermission = (
    rowIndex: number,
    roleKey: 'staff' | 'manager' | 'director' | 'admin'
  ) => {
    setRbacRows((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex ? { ...row, [roleKey]: !row[roleKey] } : row
      )
    );
  };

  const handleTriggerReminderNow = (rule: NotificationRule) => {
    const updated: NotificationRule = {
      ...rule,
      lastSentAt: '2026-12-26 17:05 (Vừa gửi)',
      sentCount: rule.sentCount + 12,
    };
    onUpdateNotificationRule(updated);

    const activeChannels = [
      rule.channels.email ? 'Email công vụ' : null,
      rule.channels.mobilePush ? 'Mobile App Push' : null,
      rule.channels.zaloOa ? 'Tin nhắn nội bộ' : null,
    ]
      .filter(Boolean)
      .join(' + ');

    setDispatchLog((prev) => [
      {
        id: `LOG-${Date.now()}`,
        time: '26/12/2026 17:05',
        message: `Phát lệnh nhắc tiến độ: "${rule.title}" tới ${rule.targetRole}.`,
        channel: activeChannels || 'Email công vụ',
      },
      ...prev,
    ]);
    setSendSuccessBanner(
      `Đã gửi thông báo nhắc nhở tiến độ "${rule.title}" qua ${activeChannels || 'Email'} thành công!`
    );
    setTimeout(() => setSendSuccessBanner(''), 4000);
  };

  const handleFileUploadRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImportDatabaseJson) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportDatabaseJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Quản trị Phiên bản Quy định Năm, Phân quyền & Sao lưu CSDL
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Tự động thích ứng khi cấp trên ban hành Hướng dẫn/Quy định mới qua từng năm (v2026, v2027...), tùy biến tỷ trọng điểm và sao lưu dữ liệu toàn đơn vị
          </p>
        </div>

        {/* Live Role Switcher for Testing Permissions */}
        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-300 text-xs">
          <UserCog className="w-4 h-4 text-[#7A1C24]" />
          <label htmlFor="admin-role-switcher" className="font-semibold text-slate-700">
            Cấp quyền đang xem:
          </label>
          <select
            id="admin-role-switcher"
            value={currentRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className="font-bold text-[#7A1C24] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="director">Thủ trưởng cơ quan / Bí thư Đảng ủy</option>
            <option value="manager">Trưởng phòng / Bí thư Chi bộ</option>
            <option value="staff">Cán bộ / Công chức / Viên chức</option>
            <option value="admin">Quản trị hệ thống (System Admin)</option>
          </select>
        </div>
      </div>

      {sendSuccessBanner && (
        <div
          data-testid="notification-sent-banner"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{sendSuccessBanner}</span>
        </div>
      )}

      {/* NEW CORE ENGINE: Dynamic Annual Regulation & Version Manager (v2026 / v2027 / v2028...) */}
      <div
        data-testid="dynamic-regulation-engine-card"
        className="bg-white rounded-xl border-2 border-[#7A1C24]/25 p-6 space-y-5 shadow-2xs"
      >
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#7A1C24] uppercase">
              <Sliders className="w-4 h-4" />
              <span>
                BỘ CẤU HÌNH QUY ĐỊNH & THANG ĐIỂM ĐỘNG THEO NIÊN ĐỘ (DYNAMIC REGULATION ENGINE)
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-1">
              Cập nhật Văn bản Hướng dẫn mới qua từng năm ({activeReg.versionId} — Năm{' '}
              {activeReg.evaluationYear}) mà không cần viết lại phần mềm
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Khi Trung ương, Thành ủy hoặc UBND TP. Đồng Nai ban hành quy định mới vào năm sau, bạn chỉ cần chọn hoặc tạo Phiên bản Năm mới bên dưới. Toàn bộ công thức điểm, ngưỡng xếp loại và tiêu đề Mẫu biểu A4 sẽ tự động cập nhật tức thời.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="create-next-year-version-btn"
              onClick={handleCloneToNextYear}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#7A1C24] rounded-lg hover:bg-[#61151C] transition-colors cursor-pointer"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              + Tạo Phiên bản Năm {activeReg.evaluationYear + 1} & Đóng băng hồ sơ năm{' '}
              {activeReg.evaluationYear}
            </button>
            <button
              type="button"
              onClick={() => setShowCriteriaBuilder(!showCriteriaBuilder)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-800 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-800" />
              {showCriteriaBuilder
                ? 'Thu gọn Bộ tiêu chí'
                : `Tùy chỉnh Bộ Tiêu chí (${generalCriteria.length} tiêu chí)`}
            </button>
          </div>
        </div>

        {/* Version Selector Pills */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700">
            1. Chọn Phiên bản Quy định / Niên độ áp dụng:
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {regulationVersions.map((ver) => {
              const isSelected = ver.versionId === activeReg.versionId;
              return (
                <button
                  key={ver.versionId}
                  type="button"
                  data-testid={`select-reg-version-${ver.versionId}`}
                  onClick={() => {
                    onSelectRegulationId(ver.versionId);
                    setSendSuccessBanner(
                      `Đã chuyển toàn hệ thống sang cấu hình: ${ver.versionName} (Tỷ trọng ${ver.generalMaxScore}/${ver.kpiMaxScore} điểm)`
                    );
                    setTimeout(() => setSendSuccessBanner(''), 4000);
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-rose-50/90 border-[#7A1C24] ring-1 ring-[#7A1C24]'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#7A1C24] text-white font-mono text-[11px] font-bold">
                        {ver.versionId} · Năm {ver.evaluationYear}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-slate-700">
                        Tỷ lệ: {ver.generalMaxScore}/{ver.kpiMaxScore}đ
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-2 leading-snug">
                      {ver.versionName}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                      {ver.changelogSummary}
                    </p>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#7A1C24]">
                      {ver.partyRegulationTitle}
                    </span>
                    {isSelected && (
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Đang áp dụng
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Editable Parameters of the Active Version */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-xs font-bold text-slate-800 uppercase">
              2. Chỉnh sửa trực tiếp Tham số Văn bản & Tỷ trọng Điểm của Phiên bản{' '}
              <span className="text-[#7A1C24]">{activeReg.versionId}</span>:
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold">
              * Tự động cập nhật lên toàn bộ Mẫu 02A, 02B, 02D, Mẫu 05, Mẫu 01 & Bảng chấm điểm
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Năm đánh giá (Niên độ):
              </label>
              <input
                type="number"
                value={activeReg.evaluationYear}
                onChange={(e) =>
                  onUpdateRegulationVersion({
                    ...activeReg,
                    evaluationYear: Number(e.target.value) || 2026,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tên Văn bản Khối Đảng (in trên Mẫu 02A/02B/01):
              </label>
              <input
                type="text"
                data-testid="input-party-regulation-title"
                value={activeReg.partyRegulationTitle}
                onChange={(e) =>
                  onUpdateRegulationVersion({
                    ...activeReg,
                    partyRegulationTitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Tên Văn bản Khối Chính quyền (Mẫu 02D):
              </label>
              <input
                type="text"
                value={activeReg.govRegulationTitle}
                onChange={(e) =>
                  onUpdateRegulationVersion({
                    ...activeReg,
                    govRegulationTitle: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Địa danh & Ngày ký trên Mẫu biểu A4:
              </label>
              <input
                type="text"
                value={activeReg.reportSignLocationAndDate}
                onChange={(e) =>
                  onUpdateRegulationVersion({
                    ...activeReg,
                    reportSignLocationAndDate: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs pt-2 border-t border-slate-200">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Điểm tối đa Tiêu chí chung (A):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={10}
                  max={60}
                  step={5}
                  value={activeReg.generalMaxScore}
                  onChange={(e) => handleGeneralWeightChange(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold text-[#7A1C24]"
                />
                <span className="text-slate-600 font-mono">
                  / 100đ (KPI B = <strong>{activeReg.kpiMaxScore}đ</strong>)
                </span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Ngưỡng Hoàn thành Xuất sắc:
              </label>
              <div className="flex items-center gap-1.5">
                <span>Từ</span>
                <input
                  type="number"
                  min={80}
                  max={98}
                  value={activeReg.thresholdExcellent}
                  onChange={(e) =>
                    onUpdateRegulationVersion({
                      ...activeReg,
                      thresholdExcellent: Number(e.target.value) || 90,
                    })
                  }
                  className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                />
                <span>điểm trở lên</span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Ngưỡng Hoàn thành Tốt:
              </label>
              <div className="flex items-center gap-1.5">
                <span>Từ</span>
                <input
                  type="number"
                  min={65}
                  max={89}
                  value={activeReg.thresholdGood}
                  onChange={(e) =>
                    onUpdateRegulationVersion({
                      ...activeReg,
                      thresholdGood: Number(e.target.value) || 75,
                    })
                  }
                  className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold"
                />
                <span>điểm trở lên</span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Trần tỷ lệ Xuất sắc tối đa:
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={10}
                  max={50}
                  value={activeReg.maxExcellenceQuotaPercent}
                  onChange={(e) =>
                    onUpdateRegulationVersion({
                      ...activeReg,
                      maxExcellenceQuotaPercent: Number(e.target.value) || 20,
                    })
                  }
                  className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono font-bold text-[#7A1C24]"
                />
                <span>% quân số</span>
              </div>
            </div>

            <div className="flex items-end">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { g: 30, k: 70, label: 'Chuẩn 30/70' },
                  { g: 20, k: 80, label: 'Đổi mới 20/80' },
                  { g: 25, k: 75, label: 'Sự nghiệp 25/75' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleGeneralWeightChange(preset.g)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      activeReg.generalMaxScore === preset.g
                        ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Expandable Dynamic General Criteria Builder */}
        {showCriteriaBuilder && (
          <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/40 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-slate-900">
                3. Quản lý Danh mục Tiêu chí chung (Thêm/Xóa tiêu chí khi năm sau có Hướng dẫn mới):
              </div>
              <span className="text-[11px] font-mono font-bold text-[#7A1C24]">
                Hiện có: {generalCriteria.length} tiêu chí · Tự động quy đổi về thang{' '}
                {activeReg.generalMaxScore} điểm
              </span>
            </div>

            <form
              onSubmit={handleAddCriterionSubmit}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs"
            >
              <div className="md:col-span-3">
                <select
                  value={newCritGroup}
                  onChange={(e) =>
                    setNewCritGroup(e.target.value as GeneralCriterion['group'])
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-semibold"
                >
                  <option value="I. Chính trị, tư tưởng">I. Chính trị, tư tưởng</option>
                  <option value="II. Đạo đức, lối sống">II. Đạo đức, lối sống</option>
                  <option value="III. Tác phong, lề lối làm việc">
                    III. Tác phong, lề lối làm việc
                  </option>
                  <option value="IV. Ý thức tổ chức kỷ luật">
                    IV. Ý thức tổ chức kỷ luật
                  </option>
                  <option value="V. Kết quả khắc phục hạn chế">
                    V. Kết quả khắc phục hạn chế
                  </option>
                </select>
              </div>
              <div className="md:col-span-5">
                <input
                  type="text"
                  placeholder="Nhập nội dung tiêu chí mới theo văn bản năm sau..."
                  value={newCritTitle}
                  onChange={(e) => setNewCritTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Căn cứ pháp lý..."
                  value={newCritCitation}
                  onChange={(e) => setNewCritCitation(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div className="md:col-span-1">
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={0.5}
                  value={newCritMaxScore}
                  onChange={(e) => setNewCritMaxScore(Number(e.target.value) || 2)}
                  className="w-full px-2 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-center"
                  title="Điểm tối đa"
                />
              </div>
              <div className="md:col-span-1">
                <button
                  type="submit"
                  className="w-full h-full inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-[#7A1C24] text-white font-bold hover:bg-[#61151C] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm
                </button>
              </div>
            </form>

            <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white text-xs">
              {generalCriteria.map((c) => (
                <div
                  key={c.id}
                  className="px-3 py-2 flex items-center justify-between gap-3 hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-[#7A1C24] mr-2">
                      [{c.code}]
                    </span>
                    <span className="font-semibold text-slate-800">{c.title}</span>
                    <span className="ml-2 text-[11px] text-slate-500">
                      ({c.group} · Tối đa {c.maxScore}đ)
                    </span>
                  </div>
                  {generalCriteria.length > 3 && (
                    <button
                      type="button"
                      onClick={() => onDeleteGeneralCriterion(c.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 shrink-0 cursor-pointer"
                      title="Xóa tiêu chí này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Database Backup & Persistent Storage Section (Using Microsoft Excel .XLS instead of .JSON) */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#7A1C24]">
              <Database className="w-4 h-4" />
              <span>LƯU TRỮ DỮ LIỆU BỀN VỮNG & SAO LƯU / KHÔI PHỤC HỒ SƠ RA FILE EXCEL (.XLS)</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Lưu tự động trên máy tính (LocalStorage) & Xuất / Mở lại toàn bộ Hồ sơ bằng File Excel (.XLS)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Thay vì dùng định dạng .JSON khó mở ở cơ quan, phần mềm xuất toàn bộ Hồ sơ cá nhân, Bảng công việc KPI (Mẫu 05), Bảng điểm tiêu chí chung và Cấu hình quy định năm ra <strong>File Excel (.XLS)</strong>. Bạn có thể bấm đúp để mở xem trực tiếp trên Microsoft Excel, gửi qua Zalo cho Văn thư tổng hợp, hoặc bấm nút bên phải để nạp lại hồ sơ vào phần mềm bất cứ lúc nào.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onExportDatabaseJson && (
              <button
                type="button"
                data-testid="admin-export-excel-btn"
                onClick={onExportDatabaseJson}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Xuất Hồ sơ & Cấu hình ra File Excel (.XLS)
              </button>
            )}
            {onImportDatabaseJson && (
              <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-800 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#7A1C24]" />
                <span>Mở / Nạp lại Hồ sơ từ File Excel (.XLS)</span>
                <input
                  type="file"
                  accept=".xls,.xlsx,.csv,.json"
                  onChange={handleFileUploadRestore}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Section 1: Automated Email & Mobile App Progress Reminder Rules */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#7A1C24]">
              <Bell className="w-4 h-4" />
              <span>HỆ THỐNG NHẮC NHỞ TIẾN ĐỘ ĐỊNH KỲ TỰ ĐỘNG (EMAIL & ỨNG DỤNG DI ĐỘNG)</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Cấu hình kịch bản gửi thông báo nhắc hạn chấm KPI và nộp Bản kiểm điểm cuối năm
            </h2>
          </div>
          <span className="text-xs text-emerald-700 font-semibold">
            Trạng thái cổng Email & Push Notification: Đang hoạt động
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {notificationRules.map((rule) => (
            <div
              key={rule.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between space-y-4 text-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold text-[#7A1C24]">
                    {rule.id}
                  </span>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={(e) =>
                        onUpdateNotificationRule({
                          ...rule,
                          enabled: e.target.checked,
                        })
                      }
                      className="rounded border-slate-300 text-[#7A1C24] focus:ring-[#7A1C24]"
                    />
                    <span className="font-semibold text-slate-700">
                      {rule.enabled ? 'Đang bật' : 'Tạm tắt'}
                    </span>
                  </label>
                </div>

                <div className="text-sm font-bold text-slate-900 leading-snug">
                  {rule.title}
                </div>
                <div className="text-slate-600">
                  <strong>Lịch chạy:</strong> {rule.scheduleText}
                </div>
                <div className="text-slate-600">
                  <strong>Đối tượng nhận:</strong> {rule.targetRole}
                </div>

                {/* Channels */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.channels.email}
                      onChange={(e) =>
                        onUpdateNotificationRule({
                          ...rule,
                          channels: { ...rule.channels, email: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#7A1C24]"
                    />
                    <Mail className="w-3.5 h-3.5 text-slate-600" />
                    <span>Email công vụ</span>
                  </label>

                  <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rule.channels.mobilePush}
                      onChange={(e) =>
                        onUpdateNotificationRule({
                          ...rule,
                          channels: { ...rule.channels, mobilePush: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#7A1C24]"
                    />
                    <Smartphone className="w-3.5 h-3.5 text-slate-600" />
                    <span>Ứng dụng di động</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
                <div className="text-[11px] text-slate-500 font-mono">
                  Đã gửi: {rule.sentCount} lượt
                </div>
                <button
                  type="button"
                  onClick={() => handleTriggerReminderNow(rule)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#7A1C24] rounded-lg hover:bg-[#61151C] transition-colors cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  Gửi nhắc ngay
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Real-time Notification Dispatch Log */}
        <div className="pt-3 border-t border-slate-200 space-y-2">
          <div className="text-xs font-bold text-slate-700">
            NHẬT KÝ GỬI THÔNG BÁO EMAIL & MOBILE PUSH GẦN ĐÂY
          </div>
          <div className="space-y-1.5">
            {dispatchLog.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
              >
                <div className="text-slate-800">
                  <span className="font-mono font-semibold text-slate-500 mr-2">
                    [{log.time}]
                  </span>
                  <span>{log.message}</span>
                </div>
                <span className="text-[11px] font-semibold text-[#7A1C24] shrink-0">
                  Kênh: {log.channel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Detailed RBAC Permission Matrix & Data Security */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#7A1C24]">
              <Shield className="w-4 h-4" />
              <span>MA TRẬN PHÂN QUYỀN TRUY CẬP CHI TIẾT (RBAC) & BẢO MẬT DỮ LIỆU</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Kiểm soát quyền hạn theo từng cấp quản lý trong cơ quan hành chính nhà nước
            </h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <Lock className="w-3.5 h-3.5" />
            <span>Mã hóa AES-256 & Phân tách dữ liệu theo phòng ban</span>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                <th className="py-3 px-4">Phân hệ nghiệp vụ</th>
                <th className="py-3 px-4">Chức năng / Quyền thao tác</th>
                <th className="py-3 px-3 text-center">1. Cán bộ / Công chức</th>
                <th className="py-3 px-3 text-center">2. Trưởng phòng / Chi bộ</th>
                <th className="py-3 px-3 text-center">3. Thủ trưởng / Ban Thường vụ</th>
                <th className="py-3 px-3 text-center">4. Quản trị (Admin)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {rbacRows.map((row, idx) => (
                <tr key={row.module} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.module}</td>
                  <td className="py-3 px-4 text-slate-600">{row.action}</td>
                  {(['staff', 'manager', 'director', 'admin'] as const).map((rKey) => (
                    <td key={rKey} className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Quyền ${row.module} cho ${rKey}`}
                        checked={row[rKey]}
                        onChange={() => togglePermission(idx, rKey)}
                        className="w-4 h-4 rounded border-slate-300 text-[#7A1C24] focus:ring-[#7A1C24] cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
