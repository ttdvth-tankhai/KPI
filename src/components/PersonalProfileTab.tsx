import React, { useState } from 'react';
import {
  Save,
  UserCheck,
  CheckCircle2,
  Shield,
  ArrowRight,
  Sparkles,
  Upload,
  FileText,
  Building2,
  Flag,
  Layers,
  Calendar,
} from 'lucide-react';
import {
  parseCustomAgencyRegulationFile,
  formatDateDdMmYyyy,
  parseDdMmYyyyToIso,
  autoMaskDdMmYyyyInput,
  type UserProfile,
  type JobPositionTemplate,
  type EvaluationTrackType,
  type GovRegulationMode,
} from '../utils/kpiEngine';

interface PersonalProfileTabProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  jobPositions: JobPositionTemplate[];
  onApplyPositionNorms: (position: JobPositionTemplate) => void;
  onNavigateNextStep?: () => void;
  onExportBackupFile?: () => void;
  onImportBackupFile?: (rawJson: string) => void;
  lastSavedTime?: string;
  onShowToast?: (msg: string) => void;
  onLoadSampleData?: () => void;
  onClearAllToBlank?: () => void;
  onApplyCustomRegulationWeights?: (generalMax: number, kpiMax: number, docNumber: string, title: string) => void;
}

export const PersonalProfileTab: React.FC<PersonalProfileTabProps> = ({
  profile,
  onUpdateProfile,
  onNavigateNextStep,
  onExportBackupFile,
  onImportBackupFile,
  lastSavedTime,
  onShowToast,
  onLoadSampleData,
  onClearAllToBlank,
  onApplyCustomRegulationWeights,
}) => {
  const [savedBanner, setSavedBanner] = useState(false);
  const [uploadedRegBanner, setUploadedRegBanner] = useState('');

  const isStep1Complete = Boolean(
    profile.fullName.trim() &&
      profile.agencyName.trim() &&
      (profile.govRole.trim() || profile.partyRole.trim())
  );

  const activeTrack: EvaluationTrackType = profile.evaluationTrack || 'both';
  const activeRegMode: GovRegulationMode = profile.govRegulationMode || 'custom_agency';
  const partyTpl: '02A' | '02B' =
    profile.partyTemplateType || (profile.templateType === '02A' ? '02A' : '02B');

  const customReg = profile.customAgencyRegulation || {
    docNumber: profile.legalBasisDocNumber || '18/QĐ-UBND',
    title: `Quy chế đánh giá, xếp loại chất lượng CBCCVC & NLĐ của ${profile.agencyName || 'Cơ quan'}`,
    issuedBy: profile.agencyName || 'UBND Phường Tân Khai, TP. Đồng Nai',
    issuedDate: '15/01/2026',
    generalMaxScore: 30,
    kpiMaxScore: 70,
    excellentThreshold: 90,
    goodThreshold: 75,
    completedThreshold: 50,
  };

  const notifySaved = (customMessage?: string) => {
    setSavedBanner(true);
    if (onShowToast) {
      onShowToast(
        customMessage ||
          `✓ Đã lưu hồ sơ: ${profile.fullName || '(Chưa nhập họ tên)'} — ${profile.agencyName}`
      );
    }
  };

  const handleFieldChange = <K extends keyof UserProfile>(
    field: K,
    value: UserProfile[K]
  ) => {
    onUpdateProfile({
      ...profile,
      [field]: value,
    });
  };

  const handleSelectTrack = (track: EvaluationTrackType) => {
    const nextTemplateType =
      track === 'gov_only'
        ? '02D'
        : partyTpl === '02A'
        ? '02A'
        : '02B';

    onUpdateProfile({
      ...profile,
      evaluationTrack: track,
      templateType: nextTemplateType,
    });
    notifySaved(
      track === 'both'
        ? '✓ Đã chọn chế độ: Xét cả 2 bên (Chính quyền chấm Chính quyền + Đảng chấm Đảng)'
        : track === 'gov_only'
        ? '✓ Đã chọn chế độ: Chỉ xét Chính quyền / Cơ quan (Mẫu cơ quan & Mẫu 02D)'
        : '✓ Đã chọn chế độ: Chỉ xét Kiểm điểm Đảng viên (Mẫu 02A / 02B)'
    );
  };

  const handleSelectPartyTemplate = (tpl: '02A' | '02B') => {
    onUpdateProfile({
      ...profile,
      partyTemplateType: tpl,
      templateType: activeTrack === 'gov_only' ? '02D' : tpl,
    });
    notifySaved(`✓ Đã chọn mẫu kiểm điểm bên Đảng: Mẫu ${tpl}`);
  };

  const handleSelectRegMode = (mode: GovRegulationMode) => {
    if (mode === 'nd233_public_service') {
      onUpdateProfile({
        ...profile,
        govRegulationMode: mode,
        governanceType: 'public_service_center',
        legalBasisDocNumber: 'NĐ-233/2026/NĐ-CP',
      });
      if (onApplyCustomRegulationWeights) {
        onApplyCustomRegulationWeights(
          30,
          70,
          'NĐ-233/2026/NĐ-CP',
          'Nghị định số 233/2026/NĐ-CP ngày 26/6/2026 của Chính phủ'
        );
      }
      notifySaved('✓ Đã áp dụng căn cứ: Nghị định 233/2026/NĐ-CP (30đ tiêu chí chung + 70đ kết quả KPI)');
    } else if (mode === 'state_civil_servant') {
      onUpdateProfile({
        ...profile,
        govRegulationMode: mode,
        governanceType: 'state_admin',
        legalBasisDocNumber: 'QC-CQHC/2026',
      });
      if (onApplyCustomRegulationWeights) {
        onApplyCustomRegulationWeights(
          30,
          70,
          'QC-CQHC/2026',
          'Quy chế đánh giá Công chức Hành chính & Hướng dẫn địa phương'
        );
      }
      notifySaved('✓ Đã áp dụng căn cứ: Quy chế Công chức Hành chính Nhà nước');
    } else {
      onUpdateProfile({
        ...profile,
        govRegulationMode: 'custom_agency',
        legalBasisDocNumber: customReg.docNumber,
      });
      if (onApplyCustomRegulationWeights) {
        onApplyCustomRegulationWeights(
          customReg.generalMaxScore,
          customReg.kpiMaxScore,
          customReg.docNumber,
          customReg.title
        );
      }
      notifySaved(`✓ Đã áp dụng Quy chế riêng của cơ quan (${customReg.docNumber})`);
    }
  };

  const handleUploadCustomRegulationFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawText = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseCustomAgencyRegulationFile(
        file.name,
        rawText,
        profile.agencyName || 'UBND Phường Tân Khai, TP. Đồng Nai'
      );
      onUpdateProfile({
        ...profile,
        govRegulationMode: 'custom_agency',
        legalBasisDocNumber: parsed.docNumber,
        customAgencyRegulation: parsed,
      });
      if (onApplyCustomRegulationWeights) {
        onApplyCustomRegulationWeights(
          parsed.generalMaxScore,
          parsed.kpiMaxScore,
          parsed.docNumber,
          parsed.title
        );
      }
      setUploadedRegBanner(
        parsed.extractedCriteriaNotes ||
          `Đã nạp file quy chế "${file.name}" (${parsed.docNumber}) làm căn cứ chấm điểm Chính quyền.`
      );
      notifySaved(`✓ Đã tải lên & áp dụng Quy chế cơ quan: ${file.name} (${parsed.docNumber})`);
    };
    reader.readAsText(file);
  };

  const handleUpdateCustomRegField = <K extends keyof typeof customReg>(
    key: K,
    val: (typeof customReg)[K]
  ) => {
    const nextReg = {
      ...customReg,
      [key]: val,
    };
    // Auto-balance 100 points if generalMaxScore or kpiMaxScore changes
    if (key === 'generalMaxScore') {
      const g = Math.max(10, Math.min(50, Number(val) || 30));
      nextReg.generalMaxScore = g;
      nextReg.kpiMaxScore = 100 - g;
    } else if (key === 'kpiMaxScore') {
      const k = Math.max(50, Math.min(90, Number(val) || 70));
      nextReg.kpiMaxScore = k;
      nextReg.generalMaxScore = 100 - k;
    }

    onUpdateProfile({
      ...profile,
      govRegulationMode: 'custom_agency',
      legalBasisDocNumber: nextReg.docNumber,
      customAgencyRegulation: nextReg,
    });

    if (onApplyCustomRegulationWeights) {
      onApplyCustomRegulationWeights(
        nextReg.generalMaxScore,
        nextReg.kpiMaxScore,
        nextReg.docNumber,
        nextReg.title
      );
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    notifySaved();
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="text-xs font-extrabold text-[#7A1C24] uppercase tracking-wider">
            BƯỚC 1 / 4 — THIẾT LẬP HỒ SƠ & CĂN CỨ XÉT ĐÁNH GIÁ
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Hồ sơ Cá nhân, Chế độ Xét (Chính quyền / Đảng) & Quy chế Cơ quan
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Chính quyền chấm theo Quy chế cơ quan (hoặc NĐ 233); Đảng chấm theo Quy định Đảng (Mẫu 02A/02B). Có thể xét riêng hoặc xét đồng thời cả 2 bên.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onLoadSampleData && (
            <button
              type="button"
              data-testid="load-sample-profile-btn"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-amber-900 bg-amber-100 border border-amber-300 rounded-lg hover:bg-amber-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#7A1C24]" />
              <span>Điền thử hồ sơ mẫu</span>
            </button>
          )}
          {onClearAllToBlank && profile.fullName.trim() && (
            <button
              type="button"
              data-testid="reset-blank-profile-btn"
              onClick={onClearAllToBlank}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span>Làm trống lại</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => notifySaved()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Lưu hồ sơ</span>
          </button>
          {onNavigateNextStep && (
            <button
              type="button"
              data-testid="step1-next-btn"
              onClick={() => {
                if (!isStep1Complete) {
                  if (onShowToast) {
                    onShowToast(
                      '⚠️ Vui lòng nhập Họ và tên, Chức vụ và Đơn vị công tác ở Mục 1 trước khi sang Bước 2!'
                    );
                  }
                  return;
                }
                notifySaved();
                onNavigateNextStep();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isStep1Complete
                  ? 'text-white bg-emerald-700 hover:bg-emerald-800 shadow-xs'
                  : 'text-white bg-[#7A1C24] hover:bg-[#61151C]'
              }`}
            >
              <span>Sang Bước 2: Bảng công việc & Chấm KPI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {savedBanner && (
        <div
          data-testid="profile-saved-banner"
          className="p-3.5 rounded-xl bg-emerald-50 border-2 border-emerald-500 text-sm font-bold text-emerald-900 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              ĐÃ LƯU HỒ SƠ ({lastSavedTime || 'vừa xong'}):{' '}
              <strong>{profile.fullName || '(Chưa nhập)'}</strong> · Chế độ xét:{' '}
              <strong>
                {activeTrack === 'both'
                  ? 'Cả 2 bên (Chính quyền + Đảng)'
                  : activeTrack === 'gov_only'
                  ? 'Chỉ xét Chính quyền / Cơ quan'
                  : 'Chỉ xét Kiểm điểm Đảng viên'}
              </strong>{' '}
              · Căn cứ Chính quyền:{' '}
              <strong>
                {activeRegMode === 'custom_agency'
                  ? `${customReg.docNumber} (${customReg.generalMaxScore}đ chung + ${customReg.kpiMaxScore}đ KPI)`
                  : activeRegMode === 'nd233_public_service'
                  ? 'Nghị định 233/2026/NĐ-CP'
                  : 'Quy chế Công chức Hành chính'}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSavedBanner(false)}
            className="text-emerald-700 hover:text-emerald-950 underline shrink-0 cursor-pointer text-xs"
          >
            Ẩn
          </button>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* KHỐI 1: THÔNG TIN CÁ NHÂN CƠ BẢN */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-[#7A1C24]" />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  1. Thông tin Cá nhân & Đơn vị Công tác
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Điền 3 ô có dấu (*) để hoàn tất Bước 1 (chuyển sang màu xanh lá và mở khóa Bước 2)
                </p>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-bold border ${
                isStep1Complete
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {isStep1Complete ? '✓ Đã đủ thông tin Bước 1' : 'Cần nhập Họ tên & Chức vụ (*)'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <label htmlFor="prof-fullname" className="block font-bold text-slate-800 mb-1.5">
                Họ và tên cán bộ / viên chức / giáo viên <span className="text-red-600">*</span>
              </label>
              <input
                id="prof-fullname"
                data-testid="profile-fullname-input"
                type="text"
                placeholder="VD: Nguyễn Văn A..."
                value={profile.fullName}
                onChange={(e) => handleFieldChange('fullName', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base border-2 border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] font-bold text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="prof-govrole" className="block font-bold text-slate-800 mb-1.5">
                Chức vụ / Chức danh nghề nghiệp <span className="text-red-600">*</span>
              </label>
              <input
                id="prof-govrole"
                data-testid="profile-position-input"
                type="text"
                placeholder="VD: Chuyên viên / Giáo viên / Viên chức..."
                value={profile.govRole}
                onChange={(e) => handleFieldChange('govRole', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base border-2 border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] font-bold text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="prof-agency" className="block font-bold text-slate-800 mb-1.5">
                Tên Cơ quan / Đơn vị / Trường học <span className="text-red-600">*</span>
              </label>
              <input
                id="prof-agency"
                type="text"
                placeholder="VD: UBND Phường Tân Khai / Trường THCS Tân Khai..."
                value={profile.agencyName}
                onChange={(e) => handleFieldChange('agencyName', e.target.value)}
                className="w-full px-3.5 py-2.5 text-base border-2 border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] font-semibold text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="prof-dept" className="block font-bold text-slate-800 mb-1.5">
                Bộ phận / Phòng ban / Tổ chuyên môn
              </label>
              <input
                id="prof-dept"
                type="text"
                placeholder="VD: Văn phòng / Tổ Khoa học Tự nhiên..."
                value={profile.department}
                onChange={(e) => handleFieldChange('department', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#7A1C24] font-semibold"
              />
            </div>

            <div>
              <label htmlFor="prof-code" className="block font-bold text-slate-800 mb-1.5">
                Mã số cán bộ / Mã viên chức (nếu có)
              </label>
              <input
                id="prof-code"
                type="text"
                placeholder="VD: CB-2026-01"
                value={profile.employeeCode}
                onChange={(e) => handleFieldChange('employeeCode', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:border-[#7A1C24]"
              />
            </div>

            <div>
              <label htmlFor="prof-dob" className="block font-bold text-slate-800 mb-1.5">
                Ngày tháng năm sinh <span className="text-xs font-mono text-slate-500">(dd/mm/yyyy)</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="prof-dob"
                  data-testid="profile-dob-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="dd/mm/yyyy (VD: 12/05/1986)"
                  value={formatDateDdMmYyyy(profile.dob)}
                  onChange={(e) =>
                    handleFieldChange('dob', autoMaskDdMmYyyyInput(e.target.value))
                  }
                  onBlur={(e) =>
                    handleFieldChange('dob', formatDateDdMmYyyy(e.target.value))
                  }
                  className="w-full pl-3.5 pr-10 py-2 text-sm border border-slate-300 rounded-lg font-mono font-semibold text-slate-900 focus:outline-none focus:border-[#7A1C24]"
                />
                <label
                  title="Chọn ngày sinh từ lịch (tự động chuyển sang dd/mm/yyyy)"
                  className="absolute right-2 flex items-center justify-center w-7 h-7 rounded-md text-slate-500 hover:text-[#7A1C24] hover:bg-slate-100 cursor-pointer overflow-hidden"
                >
                  <Calendar className="w-4 h-4 pointer-events-none" />
                  <input
                    type="date"
                    aria-label="Chọn ngày tháng năm sinh từ lịch"
                    value={
                      /^\d{4}-\d{2}-\d{2}$/.test(parseDdMmYyyyToIso(profile.dob))
                        ? parseDdMmYyyyToIso(profile.dob)
                        : '1986-05-12'
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        handleFieldChange('dob', formatDateDdMmYyyy(e.target.value));
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* KHỐI 2: CHẾ ĐỘ XÉT ĐÁNH GIÁ (CHÍNH QUYỀN CHẤM CHÍNH QUYỀN — ĐẢNG CHẤM ĐẢNG) */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#7A1C24]" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                2. Chọn Luồng Xét Đánh Giá: Chính quyền chấm Chính quyền — Đảng chấm Đảng
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Mẫu cơ quan (Chính quyền) và Mẫu bên Đảng tách biệt rõ ràng. Bạn có thể chọn xét đồng thời cả 2 bên hoặc chỉ xét 1 bên tùy đối tượng.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              type="button"
              data-testid="track-select-both"
              onClick={() => handleSelectTrack('both')}
              className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                activeTrack === 'both'
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  🏛️ + 🚩 Xét cả 2 bên (Chính quyền & Đảng)
                </span>
                {activeTrack === 'both' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[11px] font-bold shrink-0">
                    Đang chọn
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Dành cho cán bộ, công chức, viên chức, giáo viên <strong>là Đảng viên</strong>: Chính quyền chấm theo Quy chế cơ quan; Chi bộ chấm riêng theo Mẫu 02A / 02B.
              </p>
            </button>

            <button
              type="button"
              data-testid="track-select-gov-only"
              onClick={() => handleSelectTrack('gov_only')}
              className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                activeTrack === 'gov_only'
                  ? 'border-sky-600 bg-sky-50/70 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  🏛️ Chỉ xét Chính quyền / Cơ quan
                </span>
                {activeTrack === 'gov_only' && (
                  <span className="px-2 py-0.5 rounded bg-sky-700 text-white text-[11px] font-bold shrink-0">
                    Đang chọn
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Dành cho công chức, viên chức, giáo viên, người lao động <strong>chưa vào Đảng</strong>: Chấm và xuất Phiếu đánh giá của Cơ quan & Bản kiểm điểm Mẫu 02D.
              </p>
            </button>

            <button
              type="button"
              data-testid="track-select-party-only"
              onClick={() => handleSelectTrack('party_only')}
              className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                activeTrack === 'party_only'
                  ? 'border-[#7A1C24] bg-rose-50/70 shadow-xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  🚩 Chỉ xét Kiểm điểm Đảng viên
                </span>
                {activeTrack === 'party_only' && (
                  <span className="px-2 py-0.5 rounded bg-[#7A1C24] text-white text-[11px] font-bold shrink-0">
                    Đang chọn
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Chỉ lập hồ sơ kiểm điểm, tự đánh giá xếp loại Đảng viên cuối năm tại Chi bộ / Đảng ủy (Mẫu 02A hoặc Mẫu 02B theo Quy định 366-QĐ/TW).
              </p>
            </button>
          </div>

          {/* Nếu có xét Bên Đảng (both hoặc party_only) -> Hiện cấu hình Mẫu bên Đảng gọn gàng */}
          {(activeTrack === 'both' || activeTrack === 'party_only') && (
            <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200/90 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#7A1C24]">
                  <Flag className="w-4 h-4" />
                  <span>Thiết lập Hồ sơ & Mẫu biểu bên Đảng (Đảng chấm Đảng — Quy định 366-QĐ/TW):</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="party-tpl-02A"
                    onClick={() => handleSelectPartyTemplate('02A')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      partyTpl === '02A'
                        ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Mẫu 02A — Đảng viên giữ chức vụ Lãnh đạo, quản lý
                  </button>
                  <button
                    type="button"
                    data-testid="party-tpl-02B"
                    onClick={() => handleSelectPartyTemplate('02B')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                      partyTpl === '02B'
                        ? 'bg-[#7A1C24] text-white border-[#7A1C24]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Mẫu 02B — Đảng viên không giữ chức vụ quản lý
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm pt-1">
                <div>
                  <label htmlFor="prof-party-branch" className="block font-bold text-slate-800 mb-1">
                    Chi bộ sinh hoạt Đảng
                  </label>
                  <input
                    id="prof-party-branch"
                    type="text"
                    placeholder="VD: Chi bộ Văn phòng / Chi bộ Trường THCS..."
                    value={profile.partyBranch}
                    onChange={(e) => handleFieldChange('partyBranch', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div>
                  <label htmlFor="prof-party-role" className="block font-bold text-slate-800 mb-1">
                    Chức vụ trong Đảng (nếu có)
                  </label>
                  <input
                    id="prof-party-role"
                    type="text"
                    placeholder="VD: Đảng viên / Bí thư Chi bộ / Chi ủy viên..."
                    value={profile.partyRole}
                    onChange={(e) => handleFieldChange('partyRole', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-300 rounded-lg cursor-pointer font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={profile.hasConcurrentRole}
                      onChange={(e) => handleFieldChange('hasConcurrentRole', e.target.checked)}
                      className="w-4 h-4 text-[#7A1C24] rounded"
                    />
                    <span>Có giữ chức vụ kiêm nhiệm (Thêm Mẫu 02C)</span>
                  </label>
                </div>
              </div>

              {profile.hasConcurrentRole && (
                <div className="pt-1">
                  <label htmlFor="prof-concurrent-role" className="block text-xs font-bold text-slate-800 mb-1">
                    Tên chức vụ kiêm nhiệm (Hiển thị trong Mẫu 02C):
                  </label>
                  <input
                    id="prof-concurrent-role"
                    type="text"
                    placeholder="VD: Tổ trưởng Tổ Chuyển đổi số / Kiêm nhiệm Ban QLDA..."
                    value={profile.concurrentRole}
                    onChange={(e) => handleFieldChange('concurrentRole', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-semibold"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* KHỐI 3: CĂN CỨ & QUY CHẾ CHẤM ĐIỂM BÊN CHÍNH QUYỀN / CƠ QUAN (HỖ TRỢ UPLOAD QUY CHẾ RIÊNG) */}
        <div className="bg-white rounded-xl border border-slate-200/90 p-5 space-y-4">
          <div className="border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-700" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                3. Căn cứ & Quy chế Chấm điểm bên Chính quyền / Cơ quan (Có tính năng Upload Quy chế riêng)
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Không bắt buộc cố định theo Nghị định 233: Bạn có thể <strong>tải lên Quy chế riêng do cơ quan/đơn vị ban hành</strong> (tùy chỉnh thang điểm 30/70, 20/80...) hoặc chọn theo Nghị định 233/2026/NĐ-CP.
            </p>
          </div>

          {/* 3 nút chọn Căn cứ Quy chế Chính quyền */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              data-testid="reg-mode-custom-agency"
              onClick={() => handleSelectRegMode('custom_agency')}
              className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                activeRegMode === 'custom_agency'
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-2xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  📂 1. Theo Quy chế riêng của Cơ quan
                </span>
                {activeRegMode === 'custom_agency' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold">
                    Đang áp dụng
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Tải file Quy chế / Quyết định riêng do cơ quan, đơn vị ban hành để xét và tự động điều chỉnh thang điểm, phiếu in.
              </p>
            </button>

            <button
              type="button"
              data-testid="reg-mode-nd233"
              onClick={() => handleSelectRegMode('nd233_public_service')}
              className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                activeRegMode === 'nd233_public_service'
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-2xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  📜 2. Theo Nghị định 233/2026/NĐ-CP
                </span>
                {activeRegMode === 'nd233_public_service' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold">
                    Đang áp dụng
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Dành cho Đơn vị sự nghiệp công lập, Trường học, Trung tâm: 30đ tiêu chí chung (Phụ lục I) + 70đ KPI (Điều 11) + Mẫu Phụ lục II.
              </p>
            </button>

            <button
              type="button"
              data-testid="reg-mode-state-civil"
              onClick={() => handleSelectRegMode('state_civil_servant')}
              className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                activeRegMode === 'state_civil_servant'
                  ? 'border-emerald-600 bg-emerald-50/70 shadow-2xs'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">
                  🏢 3. Quy chế Công chức Hành chính
                </span>
                {activeRegMode === 'state_civil_servant' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold">
                    Đang áp dụng
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Dành cho Công chức UBND, các phòng ban hành chính nhà nước chấm điểm theo quy định đánh giá công chức hiện hành.
              </p>
            </button>
          </div>

          {/* KHUNG UPLOAD CĂN CỨ / QUY CHẾ RIÊNG CỦA CƠ QUAN & TÙY CHỈNH THANG ĐIỂM */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border-2 border-emerald-300/90 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>
                    Tải File Quy chế / Văn bản Căn cứ của Cơ quan lên để xét (PDF, Word, Excel, TXT, Ảnh):
                  </span>
                </div>
                <p className="text-xs text-emerald-900">
                  Khi tải file Quy chế của cơ quan lên, hệ thống tự động nhận diện Số hiệu, Tên quy chế và áp dụng vào Bảng chấm điểm & Phiếu xếp loại Chính quyền.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label
                  data-testid="upload-custom-regulation-label"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-2xs cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>Tải File Quy chế / Căn cứ lên</span>
                  <input
                    data-testid="upload-custom-regulation-input"
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadCustomRegulationFile(file);
                      }
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  data-testid="preset-agency-reg-20-80-btn"
                  onClick={() => {
                    const preset = {
                      docNumber: '25/QĐ-CQ',
                      title: `Quy chế đánh giá nội bộ theo hiệu suất công việc của ${profile.agencyName || 'Cơ quan'}`,
                      issuedBy: profile.agencyName || 'UBND Phường Tân Khai',
                      issuedDate: '10/01/2026',
                      fileName: 'Quy_che_noi_bo_ty_trong_20_80.pdf',
                      generalMaxScore: 20,
                      kpiMaxScore: 80,
                      excellentThreshold: 90,
                      goodThreshold: 75,
                      completedThreshold: 50,
                      extractedCriteriaNotes:
                        'Đã áp dụng mẫu Quy chế riêng cơ quan: Tỷ trọng 20 điểm tiêu chí chung + 80 điểm kết quả thực hiện công việc (KPI).',
                    };
                    onUpdateProfile({
                      ...profile,
                      govRegulationMode: 'custom_agency',
                      legalBasisDocNumber: preset.docNumber,
                      customAgencyRegulation: preset,
                    });
                    if (onApplyCustomRegulationWeights) {
                      onApplyCustomRegulationWeights(20, 80, preset.docNumber, preset.title);
                    }
                    setUploadedRegBanner(preset.extractedCriteriaNotes);
                  }}
                  className="px-3 py-2 rounded-lg bg-white border border-emerald-400 text-emerald-900 hover:bg-emerald-100 text-xs font-bold cursor-pointer"
                >
                  Thử Quy chế Cơ quan (20đ Chung / 80đ KPI)
                </button>
              </div>
            </div>

            {uploadedRegBanner && (
              <div
                data-testid="uploaded-regulation-banner"
                className="p-3 rounded-lg bg-white border border-emerald-400 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2"
              >
                <span>✓ {uploadedRegBanner}</span>
                <button
                  type="button"
                  onClick={() => setUploadedRegBanner('')}
                  className="text-emerald-700 underline cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            )}

            {/* Các ô cấu hình trực tiếp Quy chế của cơ quan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs sm:text-sm bg-white p-3.5 rounded-lg border border-emerald-200">
              <div className="lg:col-span-3">
                <label htmlFor="custom-reg-docnum" className="block font-bold text-slate-800 mb-1">
                  Số hiệu Quy chế / Căn cứ xét:
                </label>
                <input
                  id="custom-reg-docnum"
                  data-testid="custom-reg-docnum-input"
                  type="text"
                  value={
                    activeRegMode === 'custom_agency'
                      ? customReg.docNumber
                      : profile.legalBasisDocNumber || 'NĐ-233/2026/NĐ-CP'
                  }
                  onChange={(e) => handleUpdateCustomRegField('docNumber', e.target.value)}
                  placeholder="VD: 18/QĐ-UBND..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-[#7A1C24]"
                />
              </div>

              <div className="lg:col-span-5">
                <label htmlFor="custom-reg-title" className="block font-bold text-slate-800 mb-1">
                  Tên Quy chế / Văn bản căn cứ của Cơ quan (In trên Phiếu đánh giá):
                </label>
                <input
                  id="custom-reg-title"
                  data-testid="custom-reg-title-input"
                  type="text"
                  value={
                    activeRegMode === 'custom_agency'
                      ? customReg.title
                      : activeRegMode === 'nd233_public_service'
                      ? 'Nghị định số 233/2026/NĐ-CP ngày 26/6/2026 của Chính phủ'
                      : 'Quy chế đánh giá, xếp loại Công chức Hành chính Nhà nước'
                  }
                  onChange={(e) => handleUpdateCustomRegField('title', e.target.value)}
                  placeholder="VD: Quy chế đánh giá CBCCVC của UBND Phường Tân Khai..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-semibold text-slate-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="custom-reg-gen-max" className="block font-bold text-slate-800 mb-1">
                  Điểm Chung tối đa:
                </label>
                <input
                  id="custom-reg-gen-max"
                  data-testid="custom-reg-gen-max-input"
                  type="number"
                  min={10}
                  max={50}
                  step={5}
                  value={customReg.generalMaxScore}
                  onChange={(e) =>
                    handleUpdateCustomRegField('generalMaxScore', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="custom-reg-kpi-max" className="block font-bold text-slate-800 mb-1">
                  Điểm KPI tối đa:
                </label>
                <input
                  id="custom-reg-kpi-max"
                  data-testid="custom-reg-kpi-max-input"
                  type="number"
                  min={50}
                  max={90}
                  step={5}
                  value={customReg.kpiMaxScore}
                  onChange={(e) =>
                    handleUpdateCustomRegField('kpiMaxScore', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-emerald-800"
                />
              </div>
            </div>

            {/* Hàng cấu hình Chu kỳ đánh giá (Năm hành chính / Năm học Giáo viên) & Vị trí tiếp dân (KPH) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                <label htmlFor="prof-eval-cycle" className="block font-bold text-slate-800 mb-1">
                  Chu kỳ thời gian đánh giá (Hành chính 4 Quý hoặc Năm học Giáo viên):
                </label>
                <select
                  id="prof-eval-cycle"
                  value={profile.evaluationCycleType || 'calendar_year'}
                  onChange={(e) => {
                    const nextCycle = e.target.value as 'calendar_year' | 'school_year';
                    onUpdateProfile({
                      ...profile,
                      evaluationCycleType: nextCycle,
                      publicServiceSubtype:
                        nextCycle === 'school_year'
                          ? 'truong_hoc_giao_duc'
                          : profile.publicServiceSubtype,
                    });
                  }}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900"
                >
                  <option value="calendar_year">
                    Theo Năm công tác hành chính (Quý I, Quý II, Quý III, Quý IV)
                  </option>
                  <option value="school_year">
                    Theo Năm học Giáo dục — Dành cho Giáo viên / Trường học (Học kỳ I & Học kỳ II: T9 đến T5)
                  </option>
                </select>
              </div>

              <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                <span className="block font-bold text-slate-800 mb-1">
                  Đặc thù vị trí đối với tiêu chuẩn “Hài lòng người dân”:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    data-testid="select-internal-kph-position"
                    onClick={() => handleFieldChange('isCitizenFacingPosition', false)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                      !profile.isCitizenFacingPosition
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    🏢 Nội bộ / Giáo viên (KPH — Không tiếp dân)
                  </button>
                  <button
                    type="button"
                    data-testid="select-citizen-facing-position"
                    onClick={() => handleFieldChange('isCitizenFacingPosition', true)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border text-left cursor-pointer ${
                      profile.isCitizenFacingPosition
                        ? 'bg-amber-50 border-amber-600 text-amber-950'
                        : 'bg-white border-slate-300 text-slate-700'
                    }`}
                  >
                    👥 Bộ phận Một cửa / Trực tiếp tiếp dân
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* THANH LƯU FILE EXCEL & CHUYỂN BƯỚC 2 */}
        <div className="p-4 rounded-xl bg-slate-900 text-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Tự động lưu trên máy tính. Bạn có thể xuất hoặc nạp lại hồ sơ qua <strong>File Excel (.XLS)</strong>:
            </span>
            {onExportBackupFile && (
              <button
                type="button"
                data-testid="profile-export-excel-btn"
                onClick={onExportBackupFile}
                className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-bold cursor-pointer"
              >
                Xuất Hồ sơ Excel (.XLS)
              </button>
            )}
            {onImportBackupFile && (
              <label className="px-3 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-xs font-bold cursor-pointer">
                <span>Mở Hồ sơ từ Excel (.XLS)</span>
                <input
                  type="file"
                  accept=".xls,.xlsx,.csv,.json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      onImportBackupFile(String(reader.result || ''));
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onNavigateNextStep && (
              <button
                type="button"
                onClick={() => {
                  if (!isStep1Complete) {
                    if (onShowToast) {
                      onShowToast(
                        '⚠️ Vui lòng nhập Họ và tên, Chức vụ và Đơn vị công tác ở Mục 1 trước khi sang Bước 2!'
                      );
                    }
                    return;
                  }
                  notifySaved();
                  onNavigateNextStep();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <span>Hoàn tất Bước 1 & Sang Bước 2</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
