import React, { useState } from 'react';
import {
  ShieldCheck,
  Award,
  Lock,
  FileCheck2,
  X,
  HardDrive,
  CheckCircle2,
  Building2,
  Code2,
  Scale,
} from 'lucide-react';
import { QrShareCard } from './LucianUiWidgets';

interface AuthorSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  versionId: string;
  evaluationYear: number;
}

export const AuthorSecurityModal: React.FC<AuthorSecurityModalProps> = ({
  isOpen,
  onClose,
  versionId,
  evaluationYear,
}) => {
  const [activeTab, setActiveTab] = useState<'security' | 'author' | 'license'>('security');

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="author-security-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 overflow-y-auto no-print"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl my-auto">
        {/* Header */}
        <div className="bg-[#541218] text-white px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-200 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  id="author-security-modal-title"
                  className="text-base font-extrabold tracking-tight text-white"
                >
                  Chính sách Bảo mật, Giấy phép & Thông tin Tác giả (Dev by TQD)
                </h2>
                <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-[10px] font-extrabold text-amber-200 uppercase">
                  Phiên bản {versionId} · Năm {evaluationYear}
                </span>
              </div>
              <p className="text-xs text-rose-200/85 mt-0.5">
                Hệ thống Đánh giá & Kiểm điểm Liên thông e-KPI TÂN KHAI — Phường Tân Khai, TP. Đồng Nai
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng cửa sổ thông tin bảo mật và tác giả"
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-slate-100 px-6 py-2.5 border-b border-slate-200 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="tab-security-policy"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'security'
                ? 'bg-[#7A1C24] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            1. Chính sách & Cấp độ Bảo mật (Zero-Server)
          </button>
          <button
            type="button"
            data-testid="tab-license-standard"
            onClick={() => setActiveTab('license')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'license'
                ? 'bg-[#7A1C24] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            2. Giấy phép Lưu hành & Căn cứ Pháp lý
          </button>
          <button
            type="button"
            data-testid="tab-author-info"
            onClick={() => setActiveTab('author')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
              activeTab === 'author'
                ? 'bg-[#7A1C24] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            3. Thông tin Tác giả & Hồ sơ Sáng kiến (Dev by TQD)
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-5 text-slate-800">
          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <HardDrive className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-extrabold text-emerald-950">
                    Kiến trúc Bảo mật Cục bộ 100% (Local-First / Zero-Server Architecture)
                  </h3>
                  <p className="text-xs text-emerald-900 mt-1 leading-relaxed">
                    Phần mềm <strong>e-KPI TÂN KHAI</strong> được thiết kế theo mô hình xử lý hoàn toàn tại máy tính cá nhân của cán bộ, viên chức (Client-Side Local Processing). <strong>Tuyệt đối không gửi, không thu thập và không lưu trữ</strong> dữ liệu hồ sơ đảng viên, cán bộ hay bảng điểm trên bất kỳ máy chủ đám mây trung gian nào.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#7A1C24] uppercase">
                    <ShieldCheck className="w-4 h-4" />
                    Cấp độ An toàn Thông tin
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                    <li>
                      • <strong>Phân loại dữ liệu:</strong> Dữ liệu phục vụ công tác kiểm điểm, đánh giá chất lượng hành chính - sự nghiệp thường kỳ (không chứa tài liệu Bí mật Nhà nước).
                    </li>
                    <li>
                      • <strong>Cơ chế lưu trữ:</strong> Dữ liệu chỉ tồn tại tại vùng nhớ cục bộ trình duyệt (<code>window.localStorage</code>) trên máy tính đang sử dụng và trong File Excel (<code>.XLS</code>) / Word (<code>.DOC</code>) do chính cán bộ xuất ra ổ cứng.
                    </li>
                    <li>
                      • <strong>Kiểm soát toàn vẹn:</strong> Hồ sơ lưu trữ cuối năm được đóng băng kèm mã kiểm tra toàn vẹn <code>SHA-256</code> chống chỉnh sửa lùi ngày.
                    </li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#7A1C24] uppercase">
                    <FileCheck2 className="w-4 h-4" />
                    Tuân thủ Quy định Bảo vệ Dữ liệu
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1.5 leading-relaxed">
                    <li>
                      • <strong>Nghị định 13/2023/NĐ-CP</strong> của Chính phủ về Bảo vệ dữ liệu cá nhân: Người dùng có toàn quyền tự tạo, tự xuất File Excel và tự xóa trắng dữ liệu trên máy bất cứ lúc nào.
                    </li>
                    <li>
                      • <strong>Nghị định 85/2016/NĐ-CP</strong> về bảo đảm an toàn hệ thống thông tin theo cấp độ: Không mở cổng kết nối cơ sở dữ liệu ra Internet công cộng, loại bỏ 100% nguy cơ tấn công đánh cắp CSDL tập trung.
                    </li>
                    <li>
                      • <strong>Chia sẻ nội bộ an toàn:</strong> Việc tổng hợp đơn vị thực hiện qua File Excel (<code>.XLS</code>) do cán bộ chủ động gửi cho Văn thư / Trưởng bộ phận.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'license' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2">
                <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#7A1C24]" />
                  Giấy phép Sử dụng Nội bộ Công vụ & Sự nghiệp Công lập (Internal Public Service License)
                </h3>
                <p className="text-xs text-amber-900 leading-relaxed">
                  Phần mềm được cấp phép sử dụng miễn phí phục vụ công tác chuyển đổi số, cải cách hành chính và đánh giá, xếp loại chất lượng hằng quý/hằng năm tại các cơ quan thuộc <strong>Phường Tân Khai — Thành phố Đồng Nai</strong>.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5 text-xs text-slate-700 leading-relaxed">
                <div className="font-extrabold text-slate-900 uppercase text-[11px] tracking-wide">
                  Phạm vi & Căn cứ nghiệp vụ áp dụng:
                </div>
                <p>
                  <strong>1. Khối Đảng - Đoàn thể:</strong> Áp dụng theo Quy định số 366-QĐ/TW ngày 30/8/2025 của Bộ Chính trị về việc kiểm điểm và đánh giá, xếp loại chất lượng đối với tập thể, cá nhân trong hệ thống chính trị (Mẫu 02A, 02B, 03A, 03B, Mẫu 05).
                </p>
                <p>
                  <strong>2. Khối Hành chính Nhà nước & Đơn vị Sự nghiệp Công lập:</strong> Áp dụng theo Luật Viên chức, Nghị định số 90/2020/NĐ-CP và Nghị định số 48/2023/NĐ-CP của Chính phủ về đánh giá, xếp loại chất lượng cán bộ, công chức, viên chức và người lao động hợp đồng.
                </p>
                <p>
                  <strong>3. Quyền sao lưu & kế thừa:</strong> Các đơn vị được phép tự cấu hình tỷ trọng điểm, cập nhật phiên bản quy định qua từng năm (v2026, v2027...) và xuất toàn bộ mẫu biểu ra Microsoft Word (<code>.DOC</code>) / Microsoft Excel (<code>.XLS</code>) để in ký tươi, đóng dấu lưu hồ sơ theo quy định hiện hành.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'author' && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-gradient-to-br from-[#541218] to-[#7A1C24] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[10px] font-extrabold text-amber-200 uppercase">
                    <Code2 className="w-3.5 h-3.5" />
                    Tác giả phát triển & Thiết kế nghiệp vụ
                  </div>
                  <h3 className="text-lg font-extrabold tracking-tight text-white">
                    Dev by TQD
                  </h3>
                  <p className="text-xs text-rose-100/90">
                    Đơn vị công tác: Phường Tân Khai — Thành phố Đồng Nai
                  </p>
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-black/25 border border-white/15 text-right shrink-0">
                  <div className="text-[10px] text-rose-200 uppercase font-bold">Mã định danh giải pháp</div>
                  <div className="text-xs font-mono font-extrabold text-amber-300 mt-0.5">
                    SKKN-TANKHAI-{evaluationYear}-TQD
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#7A1C24]" />
                  Tóm tắt Hồ sơ Sáng kiến Kinh nghiệm / Giải pháp Chuyển đổi số Cấp cơ sở
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>Tên sáng kiến:</strong> <em>&ldquo;Xây dựng hệ thống phần mềm đánh giá KPI định lượng 4 tiêu chí (Tiến độ, Chất lượng, Số lượng, Phối hợp) và kiểm điểm liên thông Đảng - Chính quyền - Đơn vị sự nghiệp công lập (e-KPI TÂN KHAI)&rdquo;</em>.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-lg bg-white border border-slate-200">
                    <div className="text-[11px] font-extrabold text-[#7A1C24]">Tính mới & Sáng tạo</div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Tích hợp 3 khối cơ quan và tự động hóa công thức chấm điểm KPI gắn với xuất mẫu biểu chuẩn A4 và gộp file Excel (.XLS) không cần máy chủ.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-slate-200">
                    <div className="text-[11px] font-extrabold text-emerald-800">Hiệu quả thiết thực</div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Giảm trên 80% thời gian cộng điểm thủ công, chống sai lệch công thức trọng số và đồng bộ hoàn toàn giữa Mẫu 05 với Bản kiểm điểm cuối năm.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white border border-slate-200">
                    <div className="text-[11px] font-extrabold text-amber-800">Khả năng nhân rộng</div>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Áp dụng ngay cho các Trung tâm, Trường học, Trạm Y tế, UBND và Đảng ủy Phường Tân Khai mà không tốn chi phí thuê máy chủ hằng năm.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Element #478: Real Vector QR Code Share Card */}
          <QrShareCard />
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>e-KPI TÂN KHAI · Bản quyền thiết kế & phát triển: Dev by TQD</span>
          </div>
          <button
            type="button"
            data-testid="close-author-security-modal-btn"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-[#7A1C24] text-white text-xs font-extrabold hover:bg-[#61151C] transition-colors cursor-pointer"
          >
            Đã hiểu & Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
};
