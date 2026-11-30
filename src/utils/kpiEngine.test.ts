import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTaskCriteriaAverage,
  calculateWeightedQuarterKpi,
  calculateGeneralCriteriaScore,
  suggestClassification,
  aggregateFourQuarters,
  getAllowedFormsForProfile,
  calculateExcellenceQuota,
  evaluateEmulationTitles,
  formatVnNumber,
  exportTasksToCsvString,
  exportFullProfileToExcelXls,
  parseImportedExcelOrCsvFile,
  rolloverTasksToNewPeriod,
  extractAdministrativeDocumentOcr,
  calculatePublicServiceEvaluation,
  parseCustomAgencyRegulationFile,
  formatDateDdMmYyyy,
  parseDdMmYyyyToIso,
  autoMaskDdMmYyyyInput,
  splitDdMmYyyyParts,
  type KpiTask,
  type GeneralCriterion,
  type ApprovalRecord,
} from './kpiEngine';

test('calculateTaskCriteriaAverage computes 4-column A/B/C/D average accurately (Video 2 formula)', () => {
  const avg = calculateTaskCriteriaAverage({
    criteriaA: 1.0,
    criteriaB: 0.75,
    criteriaC: 1.0,
    criteriaD: 1.0,
  });
  assert.equal(avg, 0.9375);
});

test('calculateWeightedQuarterKpi weights tasks by complexity coefficient (1.0, 1.5, 2.0) and converts to 70-point pillar', () => {
  const sampleTasks: KpiTask[] = [
    {
      id: 'CV-01',
      title: 'Báo cáo tháng định kỳ',
      category: 'Theo kế hoạch',
      productName: 'Báo cáo tổng hợp tháng',
      unitName: 'Báo cáo',
      quarter: 'Q4',
      assignedQty: 3,
      completedQty: 3,
      weight: 1.0,
      dueDate: '2026-12-10',
      completedDate: '2026-12-09',
      status: 'completed',
      criteriaA: 1.0,
      criteriaB: 1.0,
      criteriaC: 1.0,
      criteriaD: 1.0,
      evidenceDoc: 'BC-102/VP',
      selfScored: true,
    },
    {
      id: 'CV-02',
      title: 'Trình dự thảo quy định đánh giá cán bộ',
      category: 'Nhiệm vụ trọng tâm',
      productName: 'Tờ trình & Dự thảo Quy định',
      unitName: 'Dự thảo',
      quarter: 'Q4',
      assignedQty: 1,
      completedQty: 1,
      weight: 2.0,
      dueDate: '2026-12-20',
      completedDate: '2026-12-18',
      status: 'completed',
      criteriaA: 1.0,
      criteriaB: 0.75,
      criteriaC: 1.0,
      criteriaD: 1.0,
      evidenceDoc: 'TTr-88/TCB',
      selfScored: true,
    },
  ];

  const result = calculateWeightedQuarterKpi(sampleTasks, 70);
  assert.equal(result.totalTasks, 2);
  assert.equal(result.completedTasks, 2);
  assert.equal(result.totalWeight, 3.0);
  assert.equal(result.kpiPercentage, 95.83);
  assert.equal(result.kpiPillarScore, 67.08);
});

test('calculateGeneralCriteriaScore sums 30-point pillar and caps at maxGeneralPillar', () => {
  const criteria: GeneralCriterion[] = [
    {
      id: 'c1',
      code: '1.1',
      group: 'I. Chính trị, tư tưởng',
      title: 'Chấp hành chủ trương, đường lối của Đảng',
      maxScore: 6,
      selfScore: 6,
      appraisedScore: 6,
      passed: true,
      note: '',
    },
    {
      id: 'c2',
      code: '1.2',
      group: 'II. Đạo đức, lối sống',
      title: 'Giữ gìn đạo đức công vụ',
      maxScore: 6,
      selfScore: 5.5,
      appraisedScore: 5.5,
      passed: true,
      note: '',
    },
  ];

  const res = calculateGeneralCriteriaScore(criteria, 30);
  assert.equal(res.selfTotal, 11.5);
  assert.equal(res.appraisedTotal, 11.5);
});

test('suggestClassification follows Hướng dẫn 02 & Quy định 366 thresholds', () => {
  assert.equal(
    suggestClassification(90.94, 91.34, true, true),
    'Hoàn thành xuất sắc nhiệm vụ'
  );
  assert.equal(
    suggestClassification(92.0, 93.0, false, true),
    'Hoàn thành tốt nhiệm vụ'
  );
  assert.equal(
    suggestClassification(92.0, 93.0, true, false),
    'Không hoàn thành nhiệm vụ'
  );
  assert.equal(
    suggestClassification(68.0, 65.0, false, true),
    'Hoàn thành nhiệm vụ'
  );
});

test('aggregateFourQuarters summarizes all 4 quarters and counts ratings accurately', () => {
  const summary = aggregateFourQuarters(
    [
      { quarter: 'Q1', score: 89.5, kpiPercent: 89.0, classification: 'Hoàn thành tốt nhiệm vụ' },
      { quarter: 'Q2', score: 91.2, kpiPercent: 92.0, classification: 'Hoàn thành xuất sắc nhiệm vụ' },
      { quarter: 'Q3', score: 92.1, kpiPercent: 93.0, classification: 'Hoàn thành xuất sắc nhiệm vụ' },
      { quarter: 'Q4', score: 90.94, kpiPercent: 91.34, classification: 'Hoàn thành xuất sắc nhiệm vụ' },
    ],
    true,
    true
  );

  assert.equal(summary.averageScore, 90.94);
  assert.equal(summary.excellentQuartersCount, 3);
  assert.equal(summary.goodQuartersCount, 1);
  assert.equal(summary.suggestedYearClassification, 'Hoàn thành xuất sắc nhiệm vụ');
});

test('getAllowedFormsForProfile supports dual-track (both Gov & Party), Gov-only, and Party-only modes cleanly', () => {
  const formsBoth = getAllowedFormsForProfile({
    evaluationTrack: 'both',
    templateType: '02A',
    partyTemplateType: '02A',
    hasConcurrentRole: true,
  });
  assert.deepEqual(
    formsBoth.map((f) => f.id),
    ['public_service_eval', '02D', 'mau05', 'scorecard', '02A', '02C', 'mau01', 'minutes']
  );

  const formsGovOnly = getAllowedFormsForProfile({
    evaluationTrack: 'gov_only',
    templateType: '02D',
    hasConcurrentRole: false,
  });
  assert.deepEqual(
    formsGovOnly.map((f) => f.id),
    ['public_service_eval', '02D', 'mau05', 'scorecard', 'mau01', 'minutes']
  );

  const formsPartyOnly = getAllowedFormsForProfile({
    evaluationTrack: 'party_only',
    templateType: '02B',
    partyTemplateType: '02B',
    hasConcurrentRole: false,
  });
  assert.deepEqual(
    formsPartyOnly.map((f) => f.id),
    ['scorecard', 'mau05', '02B', 'mau01', 'minutes']
  );

  const parsedReg = parseCustomAgencyRegulationFile(
    'QD-188_Quy_che_danh_gia_noi_bo_20_80.pdf',
    'Quyết định số QĐ-188/QĐ-UBND ngày 10/03/2026 ban hành Quy chế đánh giá nội bộ cơ quan theo thang điểm 20/80',
    'UBND Phường Tân Khai'
  );
  assert.equal(parsedReg.docNumber, '188/QĐ-UBND');
  assert.equal(parsedReg.generalMaxScore, 20);
  assert.equal(parsedReg.kpiMaxScore, 80);
});

test('calculateExcellenceQuota enforces 20% cap on Hoàn thành xuất sắc nhiệm vụ under Quy định 366-QĐ/TW', () => {
  const sampleApprovals: ApprovalRecord[] = [
    {
      id: '1',
      employeeCode: 'CB-01',
      fullName: 'Nguyễn Minh An',
      department: 'Văn phòng',
      position: 'Chánh Văn phòng',
      templateType: '02A',
      hasConcurrentRole: true,
      period: '2026',
      selfGeneralScore: 27,
      selfKpiScore: 63.94,
      selfTotalScore: 90.94,
      kpiPercent: 91.34,
      appraisedGeneralScore: 27,
      appraisedKpiScore: 63.94,
      appraisedTotalScore: 90.94,
      proposedClassification: 'Hoàn thành xuất sắc nhiệm vụ',
      approvedClassification: 'Hoàn thành xuất sắc nhiệm vụ',
      status: 'approved',
      submittedAt: '2026-12-24',
      managerComment: '',
      directorComment: '',
      hasRecognizedInitiative: true,
    },
    {
      id: '2',
      employeeCode: 'CB-02',
      fullName: 'Lê Hoàng Nam',
      department: 'Một cửa',
      position: 'Công chức',
      templateType: '02D',
      hasConcurrentRole: false,
      period: '2026',
      selfGeneralScore: 28,
      selfKpiScore: 64.4,
      selfTotalScore: 92.4,
      kpiPercent: 92.0,
      appraisedGeneralScore: 28,
      appraisedKpiScore: 64.4,
      appraisedTotalScore: 92.4,
      proposedClassification: 'Hoàn thành xuất sắc nhiệm vụ',
      approvedClassification: 'Hoàn thành xuất sắc nhiệm vụ',
      status: 'approved',
      submittedAt: '2026-12-22',
      managerComment: '',
      directorComment: '',
      hasRecognizedInitiative: true,
    },
    {
      id: '3',
      employeeCode: 'CB-03',
      fullName: 'Trần Thị Thu Hà',
      department: 'Nội vụ',
      position: 'Chuyên viên',
      templateType: '02B',
      hasConcurrentRole: false,
      period: '2026',
      selfGeneralScore: 26.5,
      selfKpiScore: 61.6,
      selfTotalScore: 88.1,
      kpiPercent: 88.0,
      appraisedGeneralScore: 26.5,
      appraisedKpiScore: 61.6,
      appraisedTotalScore: 88.1,
      proposedClassification: 'Hoàn thành tốt nhiệm vụ',
      approvedClassification: 'Hoàn thành tốt nhiệm vụ',
      status: 'approved',
      submittedAt: '2026-12-23',
      managerComment: '',
      directorComment: '',
    },
    {
      id: '4',
      employeeCode: 'CB-04',
      fullName: 'Phạm Văn Dũng',
      department: 'Tài chính',
      position: 'Chuyên viên',
      templateType: '02B',
      hasConcurrentRole: false,
      period: '2026',
      selfGeneralScore: 24,
      selfKpiScore: 53.9,
      selfTotalScore: 77.9,
      kpiPercent: 77.0,
      appraisedGeneralScore: 24,
      appraisedKpiScore: 53.9,
      appraisedTotalScore: 77.9,
      proposedClassification: 'Hoàn thành tốt nhiệm vụ',
      approvedClassification: 'Hoàn thành tốt nhiệm vụ',
      status: 'approved',
      submittedAt: '2026-12-21',
      managerComment: '',
      directorComment: '',
    },
  ];

  const quota = calculateExcellenceQuota(sampleApprovals, 20);
  // 4 staff rated Good or Better -> 20% of 4 = 0.8 -> maxAllowedExcellent = 1
  assert.equal(quota.goodOrBetterCount, 4);
  assert.equal(quota.maxAllowedExcellent, 1);
  assert.equal(quota.currentExcellentCount, 2);
  assert.equal(quota.isExceeded, true);
  assert.equal(quota.rankedCandidates[0].fullName, 'Lê Hoàng Nam');

  const emulation = evaluateEmulationTitles(sampleApprovals);
  assert.equal(emulation.ldttCount, 4);
  assert.equal(emulation.cstdCount, 2);
});

test('formatVnNumber, dd/mm/yyyy date utilities, and exportTasksToCsvString format data cleanly', () => {
  assert.equal(formatVnNumber(90.94), '90,94');
  assert.equal(formatDateDdMmYyyy('1986-05-12'), '12/05/1986');
  assert.equal(formatDateDdMmYyyy('5/8/1991'), '05/08/1991');
  assert.equal(parseDdMmYyyyToIso('12/05/1986'), '1986-05-12');
  assert.equal(autoMaskDdMmYyyyInput('12051986'), '12/05/1986');
  assert.deepEqual(splitDdMmYyyyParts('26/12/2026'), { day: '26', month: '12', year: '2026' });
  const csv = exportTasksToCsvString([]);
  assert.ok(csv.includes('Nhiệm vụ và sản phẩm'));
});

test('extractAdministrativeDocumentOcr extracts docNumber, date, governanceScope and tasks for Party, State and Public Service Center', () => {
  const partyDoc = extractAdministrativeDocumentOcr(
    'Scan_QD-227_DU_Phan_cong_nhiem_vu_Dang_uy_2026.pdf',
    'Số: QĐ-227/QĐ-ĐU ngày 15 tháng 01 năm 2026 của Đảng ủy xã Minh Hòa'
  );
  assert.equal(partyDoc.docNumber, 'QĐ-227/QĐ-ĐU');
  assert.equal(partyDoc.issuedDate, '2026-01-15');
  assert.equal(partyDoc.governanceScope, 'party_org');
  assert.ok(partyDoc.extractedTasks.length >= 1);

  const publicServiceDoc = extractAdministrativeDocumentOcr(
    'Quy_che_danh_gia_vien_chuc_Trung_tam_Dich_vu_tong_hop_QD-88_TTDVTH.pdf',
    'Quy chế đánh giá viên chức và người lao động Trung tâm Dịch vụ tổng hợp ngày 20/02/2026'
  );
  assert.equal(publicServiceDoc.docNumber, 'QĐ-88');
  assert.equal(publicServiceDoc.issuedDate, '2026-02-20');
  assert.equal(publicServiceDoc.governanceScope, 'public_service_center');
  assert.equal(publicServiceDoc.detectedDocType, 'Quy_che_danh_gia_vien_chuc');
  assert.equal(publicServiceDoc.extractedTasks.length, 2);
});

test('calculateGeneralCriteriaScore normalizes denominator to 30 when KPH (Không phát sinh) is selected (Video 3 formula: 27.5/28 * 30 = 29.46)', () => {
  const criteriaWithKph: GeneralCriterion[] = [
    {
      id: 'g1',
      code: '1.1',
      group: 'I. Chính trị, tư tưởng',
      title: 'Tiêu chí đạt đầy đủ (26/26 điểm)',
      maxScore: 26,
      selfScore: 26,
      appraisedScore: 26,
      passed: true,
      ratingLevel: 1,
      note: '',
    },
    {
      id: 'g2',
      code: '1.2',
      group: 'II. Đạo đức, lối sống',
      title: 'Tiêu chí cơ bản đạt 0,75 × 2 = 1,5 điểm',
      maxScore: 2,
      selfScore: 1.5,
      appraisedScore: 1.5,
      passed: true,
      ratingLevel: 0.75,
      note: '',
    },
    {
      id: 'g3',
      code: '1.3',
      group: 'III. Tác phong, lề lối làm việc',
      title: 'Tiêu chí không phát sinh (KPH) — Không tính vào mẫu số',
      maxScore: 2,
      selfScore: 0,
      appraisedScore: 0,
      passed: true,
      ratingLevel: 'KPH',
      note: 'KPH',
    },
  ];

  const res = calculateGeneralCriteriaScore(criteriaWithKph, 30);
  assert.equal(res.kphCount, 1);
  assert.equal(res.activeMaxTotal, 28);
  assert.equal(res.rawSelfTotal, 27.5);
  assert.equal(res.selfTotal, 29.46);

  const pubEval = calculatePublicServiceEvaluation(
    93.74,
    92.0,
    96.8,
    'Hoàn thành xuất sắc nhiệm vụ'
  );
  assert.equal(pubEval.effectiveClassification, 'Hoàn thành xuất sắc nhiệm vụ');
  assert.equal(pubEval.bonusCoefficient, 1.5);
});

test('extractAdministrativeDocumentOcr parses multi-line user assignment text into individual tasks and calculateGeneralCriteriaScore scales dynamically to 20/80 versions', () => {
  const multiLineParsed = extractAdministrativeDocumentOcr(
    'QD-99_Phan_cong_nhiem_vu_2026.pdf',
    `1. Trực tiếp phụ trách công tác truyền thanh, vận hành bản tin phát thanh hàng ngày tại phường Tân Khai
2. Tham mưu xây dựng báo cáo tổng hợp định kỳ hàng tháng và kế hoạch hoạt động quý của Trung tâm
3. Phối hợp kiểm tra, bảo dưỡng trang thiết bị kỹ thuật nhà văn hóa và hỗ trợ tuyên truyền cổ động trực quan`
  );
  assert.equal(multiLineParsed.extractedTasks.length, 3);
  assert.ok(multiLineParsed.extractedTasks[0].taskTitle.includes('truyền thanh'));
  assert.equal(multiLineParsed.extractedTasks[1].unitName, 'Báo cáo');

  // Dynamic 20/80 regulation version scaling test (30 raw max criteria scaled to 20 max pillar)
  const criteria30: GeneralCriterion[] = [
    {
      id: 'g1',
      code: '1.1',
      group: 'I. Chính trị, tư tưởng',
      title: 'Tiêu chí 1',
      maxScore: 15,
      selfScore: 15,
      appraisedScore: 15,
      passed: true,
      ratingLevel: 1,
      note: '',
    },
    {
      id: 'g2',
      code: '1.2',
      group: 'II. Đạo đức, lối sống',
      title: 'Tiêu chí 2',
      maxScore: 15,
      selfScore: 12,
      appraisedScore: 12,
      passed: true,
      ratingLevel: 0.75,
      note: '',
    },
  ];
  const scaled20 = calculateGeneralCriteriaScore(criteria30, 20);
  // 27 / 30 * 20 = 18.0
  assert.equal(scaled20.selfTotal, 18);
});

test('exportFullProfileToExcelXls, parseImportedExcelOrCsvFile, and rolloverTasksToNewPeriod handle Excel (.xls) round-trip and period rollover cleanly', () => {
  const sampleTasks: KpiTask[] = [
    {
      id: 'CV-01',
      title: 'Phụ trách vận hành hệ thống truyền thanh cơ sở phường Tân Khai',
      category: 'Nhiệm vụ trọng tâm',
      productName: 'Bản tin phát thanh hàng ngày',
      unitName: 'Bản tin',
      quarter: 'Q4',
      assignedQty: 12,
      completedQty: 12,
      weight: 1.5,
      dueDate: '2026-12-25',
      completedDate: '2026-12-22',
      status: 'completed',
      criteriaA: 1.0,
      criteriaB: 0.75,
      criteriaC: 1.0,
      criteriaD: 1.0,
      evidenceDoc: 'BC-108/TTDVTH',
      selfScored: true,
      legalBasisDocNumber: 'QĐ-108/QĐ-TTDVTH',
    },
  ];

  const xlsOutput = exportFullProfileToExcelXls({
    exportedAt: '2026-12-26T10:00:00Z',
    systemVersion: 'e-KPI TÂN KHAI (v2026.2)',
    evaluationYear: 2026,
    profile: {
      fullName: 'Nguyễn Minh An',
      employeeCode: 'CB-TK-01',
      dob: '1988-05-12',
      partyBranch: 'Chi bộ 1',
      partyCommittee: 'Đảng ủy Phường Tân Khai',
      partyRole: 'Đảng viên',
      govRole: 'Viên chức Truyền thanh',
      unionRole: 'Đoàn viên',
      department: 'Tổ Truyền thanh - Văn hóa',
      agencyName: 'Trung tâm Dịch vụ tổng hợp Phường Tân Khai',
      templateType: '02B',
      hasConcurrentRole: false,
      concurrentRole: '',
      jobPositionId: 'POS-01',
      email: 'an.nm@tankhai.gov.vn',
      phone: '0909123456',
      governanceType: 'public_service_center',
      contractType: 'Hợp đồng lao động',
    },
    tasks: sampleTasks,
    generalCriteria: [],
    quarterRecords: [],
    selfReview: {
      advantages: 'Tốt',
      limitations: 'Không',
      remediationResults: 'Đạt',
      futureDirections: 'Phát huy',
      concurrentReview: '',
      classificationReason: 'Đạt 91đ',
      hasBreakthroughProduct: true,
      noDisciplinaryViolation: true,
      proposedLevel: 'Hoàn thành xuất sắc nhiệm vụ',
    },
    generalScore: 27,
    kpiPillarScore: 65.63,
    kpiPercentage: 93.75,
    totalScore: 92.63,
    generalMaxScore: 30,
    kpiMaxScore: 70,
  });

  assert.ok(xlsOutput.includes('xmlns:x="urn:schemas-microsoft-com:office:excel"'));
  assert.ok(xlsOutput.includes('Hợp đồng lao động'));

  // Round-trip parse from .xls
  const reimported = parseImportedExcelOrCsvFile(xlsOutput);
  assert.ok(reimported.fullPayload);
  assert.equal(reimported.fullPayload?.profile.fullName, 'Nguyễn Minh An');
  assert.equal(reimported.tasks.length, 1);
  assert.equal(reimported.tasks[0].unitName, 'Bản tin');

  // Period rollover to Q1/2027
  const rolled = rolloverTasksToNewPeriod(sampleTasks, 'Q1', 2027);
  assert.equal(rolled.length, 1);
  assert.equal(rolled[0].quarter, 'Q1');
  assert.equal(rolled[0].dueDate, '2027-03-25');
  assert.equal(rolled[0].criteriaB, 1.0);
});

test('calculatePublicServiceEvaluation handles KPH internal positions without lowering classification and supports Nghị định 233/2026/NĐ-CP', () => {
  // Even if citizenSatisfactionRate is 0, an internal position (isCitizenFacingPosition = false) retains Hoàn thành xuất sắc nhiệm vụ
  const internalEval = calculatePublicServiceEvaluation(
    93.5,
    92.0,
    0,
    'Hoàn thành xuất sắc nhiệm vụ',
    false
  );
  assert.equal(internalEval.effectiveClassification, 'Hoàn thành xuất sắc nhiệm vụ');
  assert.equal(internalEval.satisfactionQualifiedForExcellence, true);
  assert.ok(internalEval.autonomyNote.includes('233/2026/NĐ-CP'));
});





