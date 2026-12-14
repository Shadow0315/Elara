// ==================== STATE & INITIALIZATION ====================
let bills = JSON.parse(localStorage.getItem('tracker_bills')) || [];
let FinanceRecords = JSON.parse(localStorage.getItem('tracker_Finance')) || [];

let billsChartInstance = null;
let FinanceChartInstance = null;

const ALL_MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const now = new Date();
const currentYear = now.getFullYear();
const currentMonthStr = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const todayIsoStr = `${currentMonthStr}-${String(now.getDate()).padStart(2, '0')}`;

document.getElementById('billChartYearLabel').textContent = currentYear;
document.getElementById('monoChartYearLabel').textContent = currentYear;
document.getElementById('billMonthFilter').value = currentMonthStr;
document.getElementById('monoMonthFilter').value = currentMonthStr;
document.getElementById('billDueDate').value = todayIsoStr;
document.getElementById('billCutoffDate').value = todayIsoStr;
document.getElementById('monoDate').value = todayIsoStr;

let latestStatementGroups = {};
let activePopoverInputId = null;
let popoverSelectedYear = currentYear;

const POPOVER_LABELS = {
  billDueDate: 'Due Date',
  billCutoffDate: 'Cut-Off Date',
  billEndDate: 'End Date',
  cutoffDateFilter: 'Filter Cut-Off Date',
  monoDate: 'Record Date'
};

const DATE_YEAR_BTN_MAP = {
  billDueDate: 'billDueYearBtn',
  billCutoffDate: 'billCutoffYearBtn',
  billEndDate: 'billEndYearBtn',
  cutoffDateFilter: 'cutoffDateFilterYearBtn',
  monoDate: 'monoDateYearBtn'
};

function formatCurrency(num) {
  return '₱' + Number(num || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateYearBtnLabels() {
  Object.entries(DATE_YEAR_BTN_MAP).forEach(([inputId, btnId]) => {
    const inputEl = document.getElementById(inputId);
    const btnEl = document.getElementById(btnId);
    if (!inputEl || !btnEl) return;
    const yr = (inputEl.value || '').split('-')[0];
    btnEl.textContent = /^\d{4}$/.test(yr) ? yr : 'Year';
  });
}

function switchTab(tabId, btnEl) {
  closeYearDatePopover();
  closeBillModal();
  document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  if (btnEl) btnEl.classList.add('active');

  if (tabId === 'bills') renderBills();
  if (tabId === 'Finance') renderFinance();
}

function setDateToToday(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.value = todayIsoStr;
  if (inputId === 'billDueDate') {
    syncCutoffIfEmpty();
  }
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
  el.dispatchEvent(new Event('change'));
}

// ==================== MODAL POP-UP CONTROLS ====================
function openBillModal() {
  resetBillFormFields();
  document.getElementById('billFormTitle').textContent = 'Add New Bill';
  document.getElementById('billSubmitBtn').textContent = 'Save Bill';
  const overlay = document.getElementById('billModalOverlay');
  overlay.classList.add('open');
  setTimeout(() => {
    document.getElementById('billName').focus();
  }, 40);
}

function closeBillModal() {
  closeYearDatePopover();
  const overlay = document.getElementById('billModalOverlay');
  if (overlay) overlay.classList.remove('open');
}

function handleModalBackdropClick(event) {
  if (event.target.id === 'billModalOverlay') {
    closeBillModal();
  }
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    const popover = document.getElementById('customDatePopover');
    if (popover && popover.classList.contains('open')) {
      closeYearDatePopover();
      return;
    }
    closeBillModal();
  }
});

// ==================== CUSTOM YEAR & DATE POPOVER ====================
function daysInMonth(year, month1Based) {
  return new Date(year, month1Based, 0).getDate();
}

function renderPopoverYears() {
  const grid = document.getElementById('cdpYearGrid');
  if (!grid) return;
  const startYear = Math.min(currentYear - 1, popoverSelectedYear - 2);
  const years = Array.from({ length: 6 }, (_, i) => startYear + i);
  grid.innerHTML = years.map(yr => {
    const activeClass = yr === popoverSelectedYear ? 'active' : '';
    return `<button type="button" class="cdp-year-btn ${activeClass}" onclick="selectPopoverYear(${yr})">${yr}</button>`;
  }).join('');
}

function openYearDatePopover(inputId, btnEl) {
  const inputEl = document.getElementById(inputId);
  const popover = document.getElementById('customDatePopover');
  if (!inputEl || !popover) return;

  if (activePopoverInputId === inputId && popover.classList.contains('open')) {
    closeYearDatePopover();
    return;
  }

  activePopoverInputId = inputId;
  document.getElementById('cdpTargetLabel').textContent = POPOVER_LABELS[inputId] || 'Select Year & Date';

  const baseDate = inputEl.value || (inputId === 'billEndDate' ? (document.getElementById('billDueDate').value || todayIsoStr) : todayIsoStr);
  const parts = baseDate.split('-');
  popoverSelectedYear = /^\d{4}$/.test(parts[0]) ? parseInt(parts[0], 10) : currentYear;
  const monthStr = /^\d{2}$/.test(parts[1]) ? parts[1] : String(now.getMonth() + 1).padStart(2, '0');
  const dayNum = /^\d{2}$/.test(parts[2]) ? parseInt(parts[2], 10) : now.getDate();

  document.getElementById('cdpMonthSelect').value = monthStr;
  document.getElementById('cdpDayInput').value = Math.min(dayNum, daysInMonth(popoverSelectedYear, parseInt(monthStr, 10)));

  renderPopoverYears();

  popover.classList.add('open');
  const rect = btnEl.getBoundingClientRect();
  const popRect = popover.getBoundingClientRect();
  const top = Math.min(window.innerHeight - popRect.height - 12, rect.bottom + 6);
  const left = Math.max(12, Math.min(window.innerWidth - popRect.width - 12, rect.left - popRect.width + rect.width));
  popover.style.top = `${Math.max(12, top)}px`;
  popover.style.left = `${left}px`;
}

function selectPopoverYear(yr) {
  popoverSelectedYear = yr;
  renderPopoverYears();
  applyPopoverSelection();
}

function stepPopoverYear(delta) {
  popoverSelectedYear += delta;
  renderPopoverYears();
  applyPopoverSelection();
}

function applyPopoverSelection() {
  if (!activePopoverInputId) return;
  const inputEl = document.getElementById(activePopoverInputId);
  const monthVal = document.getElementById('cdpMonthSelect').value || '01';
  const maxDay = daysInMonth(popoverSelectedYear, parseInt(monthVal, 10));
  const dayInput = document.getElementById('cdpDayInput');
  let dayNum = parseInt(dayInput.value, 10);
  if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
  if (dayNum > maxDay) dayNum = maxDay;
  dayInput.value = dayNum;

  const yrStr = String(popoverSelectedYear).padStart(4, '0');
  const dayStr = String(dayNum).padStart(2, '0');
  inputEl.value = `${yrStr}-${monthVal}-${dayStr}`;

  if (activePopoverInputId === 'billDueDate') {
    syncCutoffIfEmpty();
  }
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
  inputEl.dispatchEvent(new Event('change'));
}

function setPopoverToday() {
  if (!activePopoverInputId) return;
  setDateToToday(activePopoverInputId);
  const parts = todayIsoStr.split('-');
  popoverSelectedYear = parseInt(parts[0], 10);
  document.getElementById('cdpMonthSelect').value = parts[1];
  document.getElementById('cdpDayInput').value = parseInt(parts[2], 10);
  renderPopoverYears();
}

function closeYearDatePopover() {
  const popover = document.getElementById('customDatePopover');
  if (popover) popover.classList.remove('open');
  activePopoverInputId = null;
}

document.addEventListener('click', function (e) {
  const popover = document.getElementById('customDatePopover');
  if (!popover || !popover.classList.contains('open')) return;
  if (!popover.contains(e.target) && !e.target.closest('.year-trigger')) {
    closeYearDatePopover();
  }
});

// ==================== BACKUP / RESTORE ====================
function exportData() {
  const payload = {
    exportedAt: new Date().toISOString(),
    bills,
    FinanceRecords
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance-tracker-backup-${todayIsoStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!Array.isArray(parsed.bills) || !Array.isArray(parsed.FinanceRecords)) {
        alert('Invalid backup file format.');
        return;
      }
      bills = parsed.bills.map(b => ({
        ...b,
        biller: b.biller || 'General',
        frequency: b.frequency || 'Monthly',
        isFixed: Boolean(b.isFixed),
        fixedDay: b.fixedDay || parseInt((b.dueDate || '01').split('-')[2], 10) || 1,
        endDate: b.endDate || '',
        cutoffDate: b.cutoffDate || b.dueDate
      }));
      FinanceRecords = parsed.FinanceRecords;
      saveBills();
      saveFinance();
      renderBills();
      renderFinance();
      alert('Backup restored successfully!');
    } catch (err) {
      alert('Could not read backup file.');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ==================== YEAR FILTER HELPERS ====================
function syncYearSelect(selectId, years, defaultVal) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const prevVal = sel.value || defaultVal;
  sel.innerHTML = `<option value="all">All Years</option>` +
    years.map(y => `<option value="${y}">${y}</option>`).join('');
  if (Array.from(sel.options).some(o => o.value === prevVal)) {
    sel.value = prevVal;
  } else {
    sel.value = defaultVal;
  }
}

function renderQuickYearPills(containerId, selectId, years) {
  const container = document.getElementById(containerId);
  const sel = document.getElementById(selectId);
  if (!container || !sel) return;

  const activeYear = sel.value || 'all';
  const pillValues = ['all', ...years];

  container.innerHTML =
    `<span class="quick-year-label">Year:</span>` +
    pillValues.map(val => {
      const label = val === 'all' ? 'All Years' : val;
      const activeClass = activeYear === val ? 'active' : '';
      return `<button type="button" class="year-pill ${activeClass}" onclick="selectQuickYear('${selectId}', '${val}')">${escapeHtml(label)}</button>`;
    }).join('');
}

function selectQuickYear(selectId, yearVal) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  sel.value = yearVal;
  if (selectId === 'billYearFilter') renderBills();
  if (selectId === 'monoYearFilter') renderFinance();
}

function refreshBillYearOptions() {
  const yearSet = new Set([String(currentYear)]);
  bills.forEach(b => {
    const d = b.cutoffDate || b.dueDate || '';
    const y = d.split('-')[0];
    if (/^\d{4}$/.test(y)) yearSet.add(y);
  });
  const years = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  syncYearSelect('billYearFilter', years, 'all');
  syncYearSelect('billChartYearFilter', years, String(currentYear));
  renderQuickYearPills('billQuickYearRow', 'billYearFilter', years);
}

function refreshMonoYearOptions() {
  const yearSet = new Set([String(currentYear)]);
  FinanceRecords.forEach(m => {
    const y = (m.date || '').split('-')[0];
    if (/^\d{4}$/.test(y)) yearSet.add(y);
  });
  const years = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  syncYearSelect('monoYearFilter', years, 'all');
  syncYearSelect('monoChartYearFilter', years, String(currentYear));
  renderQuickYearPills('monoQuickYearRow', 'monoYearFilter', years);
}

// ==================== BILLS, FIXED & END DATE LOGIC ====================
function ordinalSuffix(n) {
  const num = parseInt(n, 10) || 1;
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}th`;
  if (num % 10 === 1) return `${num}st`;
  if (num % 10 === 2) return `${num}nd`;
  if (num % 10 === 3) return `${num}rd`;
  return `${num}th`;
}

function buildDateForMonthDay(year, month1Based, day) {
  const maxDay = daysInMonth(year, month1Based);
  const clampedDay = Math.max(1, Math.min(day, maxDay));
  return `${String(year).padStart(4, '0')}-${String(month1Based).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
}

function addMonthsToIsoDate(isoDateStr, monthsToAdd) {
  const [yStr, mStr, dStr] = (isoDateStr || todayIsoStr).split('-');
  let yr = parseInt(yStr, 10) || currentYear;
  let mo = (parseInt(mStr, 10) || (now.getMonth() + 1)) + monthsToAdd;
  const day = parseInt(dStr, 10) || now.getDate();

  yr += Math.floor((mo - 1) / 12);
  mo = ((mo - 1) % 12) + 1;
  if (mo <= 0) {
    mo += 12;
    yr -= 1;
  }
  return buildDateForMonthDay(yr, mo, day);
}

function setEndDateMonths(monthsCount) {
  const startIso = document.getElementById('billDueDate').value || todayIsoStr;
  document.getElementById('billEndDate').value = addMonthsToIsoDate(startIso, monthsCount);
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
}

function clearEndDate() {
  document.getElementById('billEndDate').value = '';
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
}

function estimateTermPeriods(startIso, endIso, frequency) {
  if (!startIso || !endIso) return null;
  const start = new Date(startIso + 'T00:00:00');
  const end = new Date(endIso + 'T00:00:00');
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;

  const monthDiff = Math.max(
    1,
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + (end.getDate() >= start.getDate() ? 1 : 0)
  );

  if (frequency === 'Every Cut-Off') {
    const cutoffs = Math.max(1, monthDiff * 2);
    return { count: cutoffs, unit: cutoffs === 1 ? 'cut-off' : 'cut-offs', months: monthDiff };
  }
  if (frequency === 'Monthly') {
    return { count: monthDiff, unit: monthDiff === 1 ? 'month' : 'months', months: monthDiff };
  }
  return { count: 1, unit: 'payment', months: monthDiff };
}

function getCutoffDateForDue(dueIso) {
  if (!dueIso) return todayIsoStr;
  const [yStr, mStr, dStr] = dueIso.split('-');
  const yr = parseInt(yStr, 10) || currentYear;
  const mo = parseInt(mStr, 10) || (now.getMonth() + 1);
  const day = parseInt(dStr, 10) || now.getDate();
  if (day <= 15) {
    return buildDateForMonthDay(yr, mo, 15);
  }
  return buildDateForMonthDay(yr, mo, daysInMonth(yr, mo));
}

function handleBillNamePreset() {
  const nameVal = (document.getElementById('billName').value || '').trim().toLowerCase();
  const fixedCheckbox = document.getElementById('billIsFixed');
  const freqSelect = document.getElementById('billFrequency');
  const endDateEl = document.getElementById('billEndDate');

  if (!fixedCheckbox.dataset.manual && (nameVal.includes('rent') || nameVal.includes('wifi') || nameVal.includes('internet') || nameVal.includes('fiber'))) {
    fixedCheckbox.checked = true;
    if (freqSelect.value === 'One-Time') {
      freqSelect.value = 'Monthly';
    }
    handleFixedToggle();
  }

  if (!endDateEl.dataset.manual && nameVal.includes('loan') && !endDateEl.value) {
    setEndDateMonths(12);
  }
  updateScheduleSummaryPreview();
}

function handleFixedToggle() {
  const isFixed = document.getElementById('billIsFixed').checked;
  document.getElementById('billIsFixed').dataset.manual = 'true';
  const fixedDayWrap = document.getElementById('fixedDayWrap');
  fixedDayWrap.style.opacity = isFixed ? '1' : '0.55';
  if (isFixed) {
    applyFixedDayToDates();
  }
  updateScheduleSummaryPreview();
}

function handleFrequencyChange() {
  const freq = document.getElementById('billFrequency').value;
  const fixedCheckbox = document.getElementById('billIsFixed');
  if (freq === 'Monthly' && !fixedCheckbox.dataset.manual) {
    fixedCheckbox.checked = true;
    handleFixedToggle();
  }
  if (freq === 'Every Cut-Off') {
    const dueEl = document.getElementById('billDueDate');
    const cutoffEl = document.getElementById('billCutoffDate');
    const dueVal = dueEl.value || todayIsoStr;
    const [yStr, mStr, dStr] = dueVal.split('-');
    const yr = parseInt(yStr, 10) || currentYear;
    const mo = parseInt(mStr, 10) || (now.getMonth() + 1);
    const day = parseInt(dStr, 10) || now.getDate();
    cutoffEl.value = day <= 15 ? buildDateForMonthDay(yr, mo, 15) : buildDateForMonthDay(yr, mo, daysInMonth(yr, mo));
    updateYearBtnLabels();
  }
  updateScheduleSummaryPreview();
}

function applyFixedDayToDates() {
  const isFixed = document.getElementById('billIsFixed').checked;
  const freq = document.getElementById('billFrequency').value;
  const dayInput = document.getElementById('billFixedDay');
  let dayNum = parseInt(dayInput.value, 10);
  if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
  if (dayNum > 31) dayNum = 31;

  if (isFixed && freq !== 'Every Cut-Off') {
    const dueEl = document.getElementById('billDueDate');
    const parts = (dueEl.value || todayIsoStr).split('-');
    const yr = parseInt(parts[0], 10) || currentYear;
    const mo = parseInt(parts[1], 10) || (now.getMonth() + 1);
    const newDue = buildDateForMonthDay(yr, mo, dayNum);
    dueEl.value = newDue;
    document.getElementById('billCutoffDate').value = getCutoffDateForDue(newDue);
    updateYearBtnLabels();
  }
  updateScheduleSummaryPreview();
}

function updateScheduleSummaryPreview() {
  const previewEl = document.getElementById('scheduleSummaryPreview');
  if (!previewEl) return;

  const amt = parseFloat(document.getElementById('billAmount').value) || 0;
  const freq = document.getElementById('billFrequency').value;
  const isFixed = document.getElementById('billIsFixed').checked;
  const fixedDay = parseInt(document.getElementById('billFixedDay').value, 10) || 1;
  const dueVal = document.getElementById('billDueDate').value || todayIsoStr;
  const cutoffVal = document.getElementById('billCutoffDate').value || dueVal;
  const endVal = document.getElementById('billEndDate').value;

  let leftText = '';
  if (freq === 'Every Cut-Off') {
    leftText = `<strong>2x / Month (Every Cut-Off)</strong> · Cut-Off: <strong>${escapeHtml(cutoffVal)}</strong>`;
  } else if (freq === 'Monthly') {
    const fixedTag = isFixed ? `Fixed every <strong>${ordinalSuffix(fixedDay)}</strong>` : `Monthly on <strong>${escapeHtml(dueVal)}</strong>`;
    leftText = `<strong>1x / Month</strong> · ${fixedTag}`;
  } else {
    const fixedTag = isFixed ? `Fixed (${ordinalSuffix(fixedDay)})` : `One-Time`;
    leftText = `<strong>1x Payment</strong> · ${fixedTag} · Due <strong>${escapeHtml(dueVal)}</strong>`;
  }

  const termInfo = estimateTermPeriods(dueVal, endVal, freq);
  let rightText = '';
  if (endVal && termInfo) {
    const termTotal = amt * termInfo.count;
    rightText = `Ends <strong>${escapeHtml(endVal)}</strong> (${termInfo.count} ${termInfo.unit}) · Term Total: <strong>${formatCurrency(termTotal)}</strong>`;
  } else if (endVal) {
    rightText = `Ends <strong>${escapeHtml(endVal)}</strong> · Per Pay: <strong>${formatCurrency(amt)}</strong>`;
  } else if (freq === 'Every Cut-Off') {
    rightText = `Per Pay: <strong>${formatCurrency(amt)}</strong> · Monthly (2x): <strong>${formatCurrency(amt * 2)}</strong>`;
  } else {
    rightText = `No End Date · Amount: <strong>${formatCurrency(amt)}</strong>`;
  }

  previewEl.innerHTML = `<span>${leftText}</span><span>${rightText}</span>`;
}

function copyDueToCutoff() {
  const dueVal = document.getElementById('billDueDate').value;
  if (dueVal) {
    document.getElementById('billCutoffDate').value = dueVal;
    updateYearBtnLabels();
    updateScheduleSummaryPreview();
  }
}

function syncCutoffIfEmpty() {
  const cutoffEl = document.getElementById('billCutoffDate');
  const dueEl = document.getElementById('billDueDate');
  if (!cutoffEl.value && dueEl.value) {
    cutoffEl.value = getCutoffDateForDue(dueEl.value);
  }
  if (dueEl.value) {
    const dayPart = parseInt(dueEl.value.split('-')[2], 10);
    if (!isNaN(dayPart)) {
      document.getElementById('billFixedDay').value = dayPart;
    }
  }
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
}

function clearCutoffDateFilter() {
  document.getElementById('cutoffDateFilter').value = '';
  updateYearBtnLabels();
  renderBills();
}

function quickCutoffFilter(period) {
  document.getElementById('cutoffFilter').value = period;
  renderBills();
}

function refreshBillerOptions() {
  const uniqueBillers = Array.from(
    new Set(
      bills
        .map(b => (b.biller || 'General').trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b));

  const datalist = document.getElementById('billerSuggestions');
  datalist.innerHTML = uniqueBillers.map(name => `<option value="${escapeHtml(name)}"></option>`).join('');

  const tableFilter = document.getElementById('billerFilter');
  const prevTableVal = tableFilter.value;
  tableFilter.innerHTML = `<option value="all">Combined (All Billers)</option>` +
    uniqueBillers.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
  tableFilter.value = Array.from(tableFilter.options).some(o => o.value === prevTableVal) ? prevTableVal : 'all';

  const chartFilter = document.getElementById('billChartBillerFilter');
  const prevChartVal = chartFilter.value;
  chartFilter.innerHTML = `<option value="all">Combined (All Billers)</option>` +
    uniqueBillers.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
  chartFilter.value = Array.from(chartFilter.options).some(o => o.value === prevChartVal) ? prevChartVal : 'all';

  const statementSelect = document.getElementById('statementBillerSelect');
  const prevStmtVal = statementSelect.value;
  statementSelect.innerHTML = `<option value="all">All Filtered Billers / Users</option>` +
    uniqueBillers.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
  statementSelect.value = Array.from(statementSelect.options).some(o => o.value === prevStmtVal) ? prevStmtVal : 'all';
}

function selectBillerChip(billerName) {
  const sel = document.getElementById('billerFilter');
  sel.value = sel.value === billerName ? 'all' : billerName;
  renderBills();
}

function advanceIsoDateByCycle(isoDateStr, frequency, fixedDay) {
  const [yStr, mStr, dStr] = (isoDateStr || todayIsoStr).split('-');
  let yr = parseInt(yStr, 10) || currentYear;
  let mo = parseInt(mStr, 10) || (now.getMonth() + 1);
  const day = parseInt(dStr, 10) || now.getDate();

  if (frequency === 'Every Cut-Off') {
    if (day <= 15) {
      return buildDateForMonthDay(yr, mo, daysInMonth(yr, mo));
    }
    mo += 1;
    if (mo > 12) {
      mo = 1;
      yr += 1;
    }
    return buildDateForMonthDay(yr, mo, 15);
  }

  mo += 1;
  if (mo > 12) {
    mo = 1;
    yr += 1;
  }
  const targetDay = fixedDay ? parseInt(fixedDay, 10) : day;
  return buildDateForMonthDay(yr, mo, targetDay);
}

function toggleBillStatus(id) {
  const index = bills.findIndex(b => b.id === id);
  if (index === -1) return;
  const current = bills[index];
  const nextStatus = current.status === 'Paid' ? 'Unpaid' : 'Paid';

  bills[index] = {
    ...current,
    status: nextStatus
  };

  const freq = current.frequency || 'Monthly';
  const isRecurring = Boolean(current.isFixed) || freq === 'Every Cut-Off' || freq === 'Monthly';
  if (nextStatus === 'Paid' && isRecurring) {
    const nextDue = advanceIsoDateByCycle(current.dueDate, freq, current.fixedDay);
    const withinEndDate = !current.endDate || nextDue <= current.endDate;

    if (withinEndDate) {
      const nextCutoff = freq === 'Every Cut-Off'
        ? nextDue
        : advanceIsoDateByCycle(current.cutoffDate || current.dueDate, freq, current.fixedDay);

      const alreadyExists = bills.some(
        b => b.name.toLowerCase() === current.name.toLowerCase() &&
             (b.biller || 'General').toLowerCase() === (current.biller || 'General').toLowerCase() &&
             b.dueDate === nextDue
      );

      if (!alreadyExists) {
        bills.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          name: current.name,
          biller: current.biller || 'General',
          amount: current.amount,
          dueDate: nextDue,
          cutoffDate: nextCutoff,
          endDate: current.endDate || '',
          status: 'Unpaid',
          frequency: freq,
          isFixed: Boolean(current.isFixed),
          fixedDay: current.fixedDay || parseInt(nextDue.split('-')[2], 10) || 1
        });
      }
    }
  }

  saveBills();
  renderBills();
}

document.getElementById('billEndDate').addEventListener('change', function () {
  this.dataset.manual = 'true';
});

document.getElementById('billForm').addEventListener('submit', function (e) {
  e.preventDefault();
  closeYearDatePopover();
  const id = document.getElementById('billEditId').value;
  const name = document.getElementById('billName').value.trim();
  const biller = document.getElementById('billBiller').value.trim() || 'General';
  const amount = parseFloat(document.getElementById('billAmount').value);
  const dueDate = document.getElementById('billDueDate').value;
  const cutoffDate = document.getElementById('billCutoffDate').value || dueDate;
  const endDate = document.getElementById('billEndDate').value || '';
  const status = document.getElementById('billStatus').value;
  const frequency = document.getElementById('billFrequency').value;
  const isFixed = document.getElementById('billIsFixed').checked;
  const fixedDay = parseInt(document.getElementById('billFixedDay').value, 10) || parseInt(dueDate.split('-')[2], 10) || 1;

  if (!name || isNaN(amount) || !dueDate || !cutoffDate) return;

  if (id) {
    const index = bills.findIndex(b => b.id === id);
    if (index > -1) {
      bills[index] = { id, name, biller, amount, dueDate, cutoffDate, endDate, status, frequency, isFixed, fixedDay };
    }
  } else {
    if (frequency === 'Every Cut-Off') {
      const [yStr, mStr] = cutoffDate.split('-');
      const yr = parseInt(yStr, 10) || currentYear;
      const mo = parseInt(mStr, 10) || (now.getMonth() + 1);
      const firstCutoff = buildDateForMonthDay(yr, mo, 15);
      const secondCutoff = buildDateForMonthDay(yr, mo, daysInMonth(yr, mo));

      bills.push({
        id: `${Date.now()}_1`,
        name,
        biller,
        amount,
        dueDate: firstCutoff,
        cutoffDate: firstCutoff,
        endDate,
        status,
        frequency: 'Every Cut-Off',
        isFixed,
        fixedDay: 15
      });

      bills.push({
        id: `${Date.now()}_2`,
        name,
        biller,
        amount,
        dueDate: secondCutoff,
        cutoffDate: secondCutoff,
        endDate,
        status,
        frequency: 'Every Cut-Off',
        isFixed,
        fixedDay: daysInMonth(yr, mo)
      });
    } else {
      bills.push({
        id: Date.now().toString(),
        name,
        biller,
        amount,
        dueDate,
        cutoffDate,
        endDate,
        status,
        frequency,
        isFixed,
        fixedDay
      });
    }
  }

  const monthFilterEl = document.getElementById('billMonthFilter');
  const entryMonth = cutoffDate.slice(0, 7);
  if (monthFilterEl.value && monthFilterEl.value !== entryMonth) {
    monthFilterEl.value = entryMonth;
  }

  saveBills();
  closeBillModal();
  resetBillFormFields();
  renderBills();
});

function saveBills() {
  localStorage.setItem('tracker_bills', JSON.stringify(bills));
}

function editBill(id) {
  const bill = bills.find(b => b.id === id);
  if (!bill) return;
  document.getElementById('billEditId').value = bill.id;
  document.getElementById('billName').value = bill.name;
  document.getElementById('billBiller').value = bill.biller || 'General';
  document.getElementById('billAmount').value = bill.amount;
  document.getElementById('billDueDate').value = bill.dueDate;
  document.getElementById('billCutoffDate').value = bill.cutoffDate || bill.dueDate;
  const endEl = document.getElementById('billEndDate');
  endEl.value = bill.endDate || '';
  endEl.dataset.manual = 'true';
  document.getElementById('billStatus').value = bill.status;
  document.getElementById('billFrequency').value = bill.frequency || 'Monthly';
  const fixedEl = document.getElementById('billIsFixed');
  fixedEl.checked = Boolean(bill.isFixed);
  fixedEl.dataset.manual = 'true';
  document.getElementById('billFixedDay').value = bill.fixedDay || parseInt((bill.dueDate || '01').split('-')[2], 10) || 1;
  document.getElementById('fixedDayWrap').style.opacity = fixedEl.checked ? '1' : '0.55';
  updateYearBtnLabels();
  updateScheduleSummaryPreview();

  document.getElementById('billFormTitle').textContent = 'Update Bill';
  document.getElementById('billSubmitBtn').textContent = 'Update Bill';
  document.getElementById('billModalOverlay').classList.add('open');
  setTimeout(() => {
    document.getElementById('billName').focus();
  }, 40);
}

function deleteBill(id) {
  if (!confirm('Delete this bill?')) return;
  bills = bills.filter(b => b.id !== id);
  saveBills();
  renderBills();
}

function resetBillFormFields() {
  closeYearDatePopover();
  document.getElementById('billForm').reset();
  document.getElementById('billEditId').value = '';
  document.getElementById('billDueDate').value = todayIsoStr;
  document.getElementById('billCutoffDate').value = todayIsoStr;
  const endEl = document.getElementById('billEndDate');
  endEl.value = '';
  delete endEl.dataset.manual;
  document.getElementById('billFrequency').value = 'Monthly';
  const fixedEl = document.getElementById('billIsFixed');
  fixedEl.checked = false;
  delete fixedEl.dataset.manual;
  document.getElementById('billFixedDay').value = now.getDate();
  document.getElementById('fixedDayWrap').style.opacity = '0.55';
  updateYearBtnLabels();
  updateScheduleSummaryPreview();
}

function clearBillFilters() {
  document.getElementById('billSearchFilter').value = '';
  document.getElementById('billerFilter').value = 'all';
  document.getElementById('billTypeFilter').value = 'all';
  document.getElementById('cutoffFilter').value = 'all';
  document.getElementById('cutoffDateFilter').value = '';
  document.getElementById('billYearFilter').value = 'all';
  document.getElementById('billMonthFilter').value = '';
  document.getElementById('statementBillerSelect').value = 'all';
  updateYearBtnLabels();
  renderBills();
}

function getCutoffPeriod(dateString) {
  if (!dateString) return '1';
  const day = parseInt(dateString.split('-')[2], 10);
  return day <= 15 ? '1' : '2';
}

function renderBills() {
  refreshBillerOptions();
  refreshBillYearOptions();
  updateYearBtnLabels();

  const searchQuery = (document.getElementById('billSearchFilter').value || '').trim().toLowerCase();
  const billerFilter = document.getElementById('billerFilter').value;
  const billTypeFilter = document.getElementById('billTypeFilter').value;
  const cutoffFilter = document.getElementById('cutoffFilter').value;
  const cutoffDateFilter = document.getElementById('cutoffDateFilter').value;
  const yearFilter = document.getElementById('billYearFilter').value;
  const monthFilter = document.getElementById('billMonthFilter').value;
  const tbody = document.getElementById('billsTableBody');
  tbody.innerHTML = '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  let allCombinedSum = 0;
  let firstCutoffUnpaid = 0;
  let secondCutoffUnpaid = 0;
  let filteredCombinedSum = 0;
  let filteredUnpaidSum = 0;
  let filteredPaidSum = 0;
  let filteredFixedSum = 0;
  let upcomingCount = 0;
  let visibleRows = 0;

  const perBillerTotals = {};
  const statementGroups = {};

  const sortedBills = [...bills].sort((a, b) => new Date(a.cutoffDate || a.dueDate) - new Date(b.cutoffDate || b.dueDate));

  sortedBills.forEach(rawBill => {
    const bill = {
      ...rawBill,
      biller: (rawBill.biller || 'General').trim() || 'General',
      frequency: rawBill.frequency || 'Monthly',
      isFixed: Boolean(rawBill.isFixed),
      fixedDay: rawBill.fixedDay || parseInt((rawBill.dueDate || '01').split('-')[2], 10) || 1,
      endDate: rawBill.endDate || '',
      cutoffDate: rawBill.cutoffDate || rawBill.dueDate
    };

    allCombinedSum += bill.amount;

    const dueObj = new Date(bill.dueDate + 'T00:00:00');
    if (bill.status !== 'Paid' && dueObj >= today && dueObj <= nextWeek) {
      upcomingCount++;
    }

    const billYear = (bill.cutoffDate || bill.dueDate || '').split('-')[0];
    const matchesYear = yearFilter === 'all' || billYear === yearFilter;
    const matchesSearch = !searchQuery ||
      bill.name.toLowerCase().includes(searchQuery) ||
      bill.biller.toLowerCase().includes(searchQuery) ||
      bill.frequency.toLowerCase().includes(searchQuery) ||
      bill.endDate.toLowerCase().includes(searchQuery) ||
      (bill.isFixed && 'fixed'.includes(searchQuery));
    const matchesMonth = !monthFilter || bill.cutoffDate.startsWith(monthFilter) || bill.dueDate.startsWith(monthFilter);
    const matchesCutoffDate = !cutoffDateFilter || bill.cutoffDate === cutoffDateFilter;
    const cutoffPeriod = getCutoffPeriod(bill.cutoffDate);
    const matchesCutoff = cutoffFilter === 'all' || cutoffPeriod === cutoffFilter;

    let matchesType = true;
    if (billTypeFilter === 'Fixed') matchesType = bill.isFixed;
    else if (billTypeFilter === 'With End Date') matchesType = Boolean(bill.endDate);
    else if (billTypeFilter === 'Every Cut-Off') matchesType = bill.frequency === 'Every Cut-Off';
    else if (billTypeFilter === 'Monthly') matchesType = bill.frequency === 'Monthly';
    else if (billTypeFilter === 'One-Time') matchesType = bill.frequency === 'One-Time';

    if (matchesYear && matchesSearch && matchesMonth && matchesCutoffDate && matchesCutoff && matchesType) {
      if (!perBillerTotals[bill.biller]) {
        perBillerTotals[bill.biller] = { total: 0, unpaid: 0 };
      }
      perBillerTotals[bill.biller].total += bill.amount;
      if (bill.status !== 'Paid') {
        perBillerTotals[bill.biller].unpaid += bill.amount;
      }
    }

    const matchesBiller = billerFilter === 'all' || bill.biller === billerFilter;
    if (!matchesYear || !matchesSearch || !matchesMonth || !matchesCutoffDate || !matchesCutoff || !matchesType || !matchesBiller) return;

    visibleRows++;
    filteredCombinedSum += bill.amount;
    if (bill.isFixed) filteredFixedSum += bill.amount;
    if (bill.status === 'Paid') {
      filteredPaidSum += bill.amount;
    } else {
      filteredUnpaidSum += bill.amount;
      if (cutoffPeriod === '1') firstCutoffUnpaid += bill.amount;
      if (cutoffPeriod === '2') secondCutoffUnpaid += bill.amount;
    }

    const isPaid = bill.status === 'Paid';
    let badgeHtml = `<span class="badge badge-paid">Paid</span>`;
    let statusText = 'Paid';
    if (!isPaid) {
      if (dueObj < today) {
        badgeHtml = `<span class="badge badge-overdue">Overdue</span>`;
        statusText = 'Overdue';
      } else {
        badgeHtml = `<span class="badge badge-upcoming">Upcoming</span>`;
        statusText = 'Upcoming';
      }
    }

    const freqLabel = bill.frequency === 'Every Cut-Off'
      ? '2x / Mo (Cut-Off)'
      : (bill.frequency === 'Monthly' ? '1x / Mo' : '1x One-Time');
    const fixedBadge = bill.isFixed
      ? `<span class="badge badge-fixed">Fixed · ${ordinalSuffix(bill.fixedDay)}</span>`
      : '';
    const endBadge = bill.endDate
      ? `<div><span class="badge badge-end">Ends ${escapeHtml(bill.endDate)}</span></div>`
      : '';

    if (!statementGroups[bill.biller]) {
      statementGroups[bill.biller] = {
        biller: bill.biller,
        items: [],
        total: 0,
        unpaidToPay: 0,
        paidTotal: 0,
        cutoffDates: new Set()
      };
    }
    statementGroups[bill.biller].items.push({
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      cutoffDate: bill.cutoffDate,
      endDate: bill.endDate,
      cutoffPeriod,
      frequencyLabel: freqLabel,
      isFixed: bill.isFixed,
      fixedDay: bill.fixedDay,
      statusText,
      isPaid
    });
    statementGroups[bill.biller].total += bill.amount;
    statementGroups[bill.biller].cutoffDates.add(bill.cutoffDate);
    if (isPaid) {
      statementGroups[bill.biller].paidTotal += bill.amount;
    } else {
      statementGroups[bill.biller].unpaidToPay += bill.amount;
    }

    const toggleBtnHtml = isPaid
      ? `<button type="button" class="btn-unpaid-toggle btn-sm" onclick="toggleBillStatus('${bill.id}')">Mark Unpaid</button>`
      : `<button type="button" class="btn-paid-toggle btn-sm" onclick="toggleBillStatus('${bill.id}')">Mark Paid</button>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Bill Name"><div><strong>${escapeHtml(bill.name)}</strong>${fixedBadge}</div></td>
      <td data-label="Biller / User"><span class="badge badge-biller">${escapeHtml(bill.biller)}</span></td>
      <td data-label="Schedule & End"><div><span class="badge badge-cycle">${escapeHtml(freqLabel)}</span>${endBadge}</div></td>
      <td data-label="Amount"><strong>${formatCurrency(bill.amount)}</strong></td>
      <td data-label="Due Date">${escapeHtml(bill.dueDate)}</td>
      <td data-label="Cut-Off Date">${escapeHtml(bill.cutoffDate)} <span style="color:var(--muted);font-size:0.72rem;">(${cutoffPeriod === '1' ? '1st' : '2nd'})</span></td>
      <td data-label="Status">${badgeHtml}</td>
      <td data-label="Actions">
        <div class="action-btns">
          ${toggleBtnHtml}
          <button type="button" class="btn-edit btn-sm" onclick="editBill('${bill.id}')">Edit</button>
          <button type="button" class="btn-delete btn-sm" onclick="deleteBill('${bill.id}')">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (visibleRows === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-msg empty-cell">No bills match the current search or filter.</td></tr>`;
  }

  const breakdownEl = document.getElementById('billerBreakdown');
  const billerKeys = Object.keys(perBillerTotals).sort((a, b) => a.localeCompare(b));
  if (billerKeys.length > 0) {
    breakdownEl.innerHTML = billerKeys.map(name => {
      const info = perBillerTotals[name];
      const isActive = billerFilter === name ? 'active' : '';
      return `
        <button type="button" class="biller-chip ${isActive}" onclick="selectBillerChip('${escapeHtml(name.replace(/'/g, "\\'"))}')">
          <span>${escapeHtml(name)}:</span>
          <strong>${formatCurrency(info.total)}</strong>
          <span style="color:#b45309;font-size:0.72rem;">(Unpaid: ${formatCurrency(info.unpaid)})</span>
        </button>
      `;
    }).join('');
  } else {
    breakdownEl.innerHTML = '';
  }

  const activeScopeLabel = billerFilter === 'all' ? 'Combined Total' : `${billerFilter}`;
  const filterTags = [
    yearFilter !== 'all' ? yearFilter : '',
    billTypeFilter !== 'all' ? billTypeFilter : '',
    searchQuery ? `"${searchQuery}"` : ''
  ].filter(Boolean).join(' · ');

  document.getElementById('billFilteredLabel').textContent =
    filterTags ? `${activeScopeLabel} · ${filterTags}` : activeScopeLabel;
  document.getElementById('billFilteredTotal').textContent = formatCurrency(filteredCombinedSum);
  document.getElementById('billFilteredBreakdown').textContent =
    `Unpaid: ${formatCurrency(filteredUnpaidSum)} · Paid: ${formatCurrency(filteredPaidSum)}`;

  document.getElementById('billFirstCutoff').textContent = formatCurrency(firstCutoffUnpaid);
  document.getElementById('billSecondCutoff').textContent = formatCurrency(secondCutoffUnpaid);
  document.getElementById('billUpcomingCount').textContent = `${upcomingCount} Bill(s)`;
  document.getElementById('billAllCombinedSub').textContent = `All Saved: ${formatCurrency(allCombinedSum)}`;

  const railUnpaidEl = document.getElementById('railUnpaidTotal');
  const railPaidEl = document.getElementById('railPaidTotal');
  const railFixedEl = document.getElementById('railFixedTotal');
  if (railUnpaidEl) railUnpaidEl.textContent = formatCurrency(filteredUnpaidSum);
  if (railPaidEl) railPaidEl.textContent = formatCurrency(filteredPaidSum);
  if (railFixedEl) railFixedEl.textContent = formatCurrency(filteredFixedSum);

  latestStatementGroups = statementGroups;
  renderBillerStatements();
  updateBillsChart();
}

function renderBillerStatements() {
  const grid = document.getElementById('billerStatementsGrid');
  const selectedBiller = document.getElementById('statementBillerSelect').value;
  const keys = Object.keys(latestStatementGroups)
    .filter(name => selectedBiller === 'all' || name === selectedBiller)
    .sort((a, b) => a.localeCompare(b));

  if (keys.length === 0) {
    grid.innerHTML = `<p class="empty-msg">No biller statements available for the selected filter.</p>`;
    return;
  }

  grid.innerHTML = keys.map(name => {
    const grp = latestStatementGroups[name];
    const cutoffList = Array.from(grp.cutoffDates).sort();
    const cutoffSummaryText = cutoffList.length > 0 ? cutoffList.join(', ') : '—';

    const itemsHtml = grp.items.map(item => {
      const itemBadgeClass = item.isPaid
        ? 'badge-paid'
        : (item.statusText === 'Overdue' ? 'badge-overdue' : 'badge-upcoming');
      const fixedNote = item.isFixed ? ` · Fixed (${ordinalSuffix(item.fixedDay)})` : '';
      const endNote = item.endDate ? ` · Ends ${item.endDate}` : '';
      return `
        <li class="statement-item">
          <div>
            <div class="statement-item-name">${escapeHtml(item.name)} <span style="color:var(--muted);font-weight:600;font-size:0.73rem;">(${escapeHtml(item.frequencyLabel)}${fixedNote}${escapeHtml(endNote)})</span></div>
            <div class="statement-item-dates">Cut-Off: ${escapeHtml(item.cutoffDate)} (${item.cutoffPeriod === '1' ? '1st' : '2nd'}) · Due: ${escapeHtml(item.dueDate)}</div>
          </div>
          <div class="statement-item-right">
            <div><strong>${formatCurrency(item.amount)}</strong></div>
            <span class="badge ${itemBadgeClass}">${escapeHtml(item.statusText)}</span>
          </div>
        </li>
      `;
    }).join('');

    return `
      <div class="statement-card">
        <div>
          <div class="statement-card-top">
            <div>
              <div class="statement-biller-title">${escapeHtml(grp.biller)}</div>
              <div class="statement-meta">Cut-Off Date(s): ${escapeHtml(cutoffSummaryText)} · ${grp.items.length} item(s)</div>
            </div>
            <button type="button" class="btn-outline btn-sm" onclick="copySingleStatement('${escapeHtml(grp.biller.replace(/'/g, "\\'"))}')">Copy</button>
          </div>
          <ul class="statement-items" style="margin-top:10px;">
            ${itemsHtml}
          </ul>
        </div>
        <div class="statement-footer">
          <div>
            <div class="statement-total-label">Total to Pay (Unpaid)</div>
            <div class="statement-total-val text-warning">${formatCurrency(grp.unpaidToPay)}</div>
          </div>
          <div style="text-align:right;">
            <div class="statement-total-label">Statement Total (Paid: ${formatCurrency(grp.paidTotal)})</div>
            <div class="statement-total-val text-primary">${formatCurrency(grp.total)}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function copySingleStatement(billerName) {
  const grp = latestStatementGroups[billerName];
  if (!grp) return;

  const lines = [
    `STATEMENT OF ACCOUNT - ${grp.biller.toUpperCase()}`,
    `Cut-Off Date(s): ${Array.from(grp.cutoffDates).sort().join(', ') || '—'}`,
    `----------------------------------------`
  ];

  grp.items.forEach(item => {
    const fixedNote = item.isFixed ? ` | Fixed (${ordinalSuffix(item.fixedDay)})` : '';
    const endNote = item.endDate ? ` | Ends: ${item.endDate}` : '';
    lines.push(`• ${item.name} (${item.frequencyLabel}${fixedNote}${endNote}) — ${formatCurrency(item.amount)} | Cut-Off: ${item.cutoffDate} | Due: ${item.dueDate} [${item.statusText}]`);
  });

  lines.push(`----------------------------------------`);
  lines.push(`Total to Pay (Unpaid): ${formatCurrency(grp.unpaidToPay)}`);
  lines.push(`Total Bills: ${formatCurrency(grp.total)} (Paid: ${formatCurrency(grp.paidTotal)})`);

  const text = lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      alert(`Statement for "${grp.biller}" copied to clipboard!`);
    }).catch(() => {
      prompt('Copy statement text:', text);
    });
  } else {
    prompt('Copy statement text:', text);
  }
}

function updateBillsChart() {
  const yearFilter = document.getElementById('billChartYearFilter')
    ? document.getElementById('billChartYearFilter').value
    : String(currentYear);
  const billerFilter = document.getElementById('billChartBillerFilter')
    ? document.getElementById('billChartBillerFilter').value
    : 'all';
  const statusFilter = document.getElementById('billChartStatusFilter')
    ? document.getElementById('billChartStatusFilter').value
    : 'all';
  const monthFilter = document.getElementById('billChartMonthFilter')
    ? document.getElementById('billChartMonthFilter').value
    : 'all';

  const yearLabelEl = document.getElementById('billChartYearLabel');
  if (yearLabelEl) {
    yearLabelEl.textContent = yearFilter === 'all' ? 'All Years' : yearFilter;
  }

  const monthlyTotals = Array(12).fill(0);

  bills.forEach(rawBill => {
    const billerName = (rawBill.biller || 'General').trim() || 'General';
    if (billerFilter !== 'all' && billerName !== billerFilter) return;
    if (statusFilter !== 'all' && rawBill.status !== statusFilter) return;

    const targetDate = rawBill.cutoffDate || rawBill.dueDate || '';
    const [year, month] = targetDate.split('-');
    if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month)) return;
    if (yearFilter !== 'all' && year !== yearFilter) return;

    const mIdx = parseInt(month, 10) - 1;
    if (mIdx >= 0 && mIdx < 12) {
      monthlyTotals[mIdx] += rawBill.amount;
    }
  });

  const selectedIdx = monthFilter === 'all' ? null : parseInt(monthFilter, 10);
  const labels = selectedIdx !== null ? [ALL_MONTH_LABELS[selectedIdx]] : ALL_MONTH_LABELS;
  const chartData = selectedIdx !== null ? [monthlyTotals[selectedIdx]] : monthlyTotals;

  const whoLabel = billerFilter === 'all' ? 'Combined' : billerFilter;
  const statusLabelMap = {
    all: 'All Bills',
    Unpaid: 'Unpaid / Upcoming',
    Paid: 'Paid'
  };
  const colorMap = {
    all: '#1ea672',
    Unpaid: '#f59e0b',
    Paid: '#16a34a'
  };

  const ctx = document.getElementById('billsChart').getContext('2d');
  if (billsChartInstance) billsChartInstance.destroy();

  billsChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: `${whoLabel} — ${statusLabelMap[statusFilter] || 'Bills'} (₱)`,
        data: chartData,
        backgroundColor: colorMap[statusFilter] || '#1ea672',
        borderRadius: 7,
        maxBarThickness: 54
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#16241d', font: { weight: '700', size: 12 } } }
      },
      scales: {
        x: { ticks: { color: '#5c7065', font: { size: 12, weight: '600' } }, grid: { color: '#e6f0ea' } },
        y: { ticks: { color: '#5c7065', font: { size: 12 } }, grid: { color: '#e6f0ea' } }
      }
    }
  });
}

// ==================== Finance / SERVICES LOGIC ====================
document.getElementById('monoForm').addEventListener('submit', function (e) {
  e.preventDefault();
  closeYearDatePopover();
  const id = document.getElementById('monoEditId').value;
  const name = document.getElementById('monoName').value.trim();
  const type = document.getElementById('monoType').value;
  const amount = parseFloat(document.getElementById('monoAmount').value);
  const date = document.getElementById('monoDate').value;

  if (!name || isNaN(amount) || !date) return;

  if (id) {
    const index = FinanceRecords.findIndex(m => m.id === id);
    if (index > -1) FinanceRecords[index] = { id, name, type, amount, date };
  } else {
    FinanceRecords.push({
      id: Date.now().toString(),
      name,
      type,
      amount,
      date
    });
  }

  const monthFilterEl = document.getElementById('monoMonthFilter');
  const entryMonth = date.slice(0, 7);
  if (monthFilterEl.value && monthFilterEl.value !== entryMonth) {
    monthFilterEl.value = entryMonth;
  }

  saveFinance();
  resetMonoForm();
  renderFinance();
});

function saveFinance() {
  localStorage.setItem('tracker_Finance', JSON.stringify(FinanceRecords));
}

function editFinance(id) {
  const item = FinanceRecords.find(m => m.id === id);
  if (!item) return;
  document.getElementById('monoEditId').value = item.id;
  document.getElementById('monoName').value = item.name;
  document.getElementById('monoType').value = item.type;
  document.getElementById('monoAmount').value = item.amount;
  document.getElementById('monoDate').value = item.date;
  updateYearBtnLabels();

  document.getElementById('monoFormTitle').textContent = 'Update Record';
  document.getElementById('monoSubmitBtn').textContent = 'Update Record';
  document.getElementById('monoCancelBtn').style.display = 'inline-block';

  const dateInput = document.getElementById('monoDate');
  dateInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
  dateInput.focus();
}

function deleteFinance(id) {
  if (!confirm('Delete this transaction?')) return;
  FinanceRecords = FinanceRecords.filter(m => m.id !== id);
  saveFinance();
  renderFinance();
}

function resetMonoForm() {
  closeYearDatePopover();
  document.getElementById('monoForm').reset();
  document.getElementById('monoEditId').value = '';
  document.getElementById('monoDate').value = todayIsoStr;
  updateYearBtnLabels();
  document.getElementById('monoFormTitle').textContent = 'Add Finance Entry';
  document.getElementById('monoSubmitBtn').textContent = 'Add Record';
  document.getElementById('monoCancelBtn').style.display = 'none';
}

function clearMonoFilters() {
  document.getElementById('monoSearchFilter').value = '';
  document.getElementById('monoYearFilter').value = 'all';
  document.getElementById('monoMonthFilter').value = '';
  document.getElementById('monoTypeFilter').value = 'all';
  renderFinance();
}

function renderFinance() {
  refreshMonoYearOptions();

  const searchQuery = (document.getElementById('monoSearchFilter').value || '').trim().toLowerCase();
  const yearFilter = document.getElementById('monoYearFilter').value;
  const monthFilter = document.getElementById('monoMonthFilter').value;
  const typeFilter = document.getElementById('monoTypeFilter').value;
  const tbody = document.getElementById('monoTableBody');
  tbody.innerHTML = '';

  let grossIncome = 0;
  let totalExpenses = 0;
  let visibleRows = 0;

  const sorted = [...FinanceRecords].sort((a, b) => new Date(b.date) - new Date(a.date));

  sorted.forEach(item => {
    const itemYear = (item.date || '').split('-')[0];
    const matchesYear = yearFilter === 'all' || itemYear === yearFilter;
    const matchesMonth = !monthFilter || item.date.startsWith(monthFilter);
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesSearch = !searchQuery ||
      item.name.toLowerCase().includes(searchQuery) ||
      item.type.toLowerCase().includes(searchQuery);

    if (matchesYear && matchesMonth && matchesType && matchesSearch) {
      if (item.type === 'Income') grossIncome += item.amount;
      if (item.type === 'Expense') totalExpenses += item.amount;
    }

    if (!matchesYear || !matchesMonth || !matchesType || !matchesSearch) return;

    visibleRows++;
    const badge = item.type === 'Income'
      ? `<span class="badge badge-income">Income</span>`
      : `<span class="badge badge-expense">Expense</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td data-label="Name / Client"><strong>${escapeHtml(item.name)}</strong></td>
      <td data-label="Type">${badge}</td>
      <td data-label="Amount"><strong>${formatCurrency(item.amount)}</strong></td>
      <td data-label="Date">${escapeHtml(item.date)}</td>
      <td data-label="Actions">
        <div class="action-btns">
          <button type="button" class="btn-edit btn-sm" onclick="editFinance('${item.id}')">Edit</button>
          <button type="button" class="btn-delete btn-sm" onclick="deleteFinance('${item.id}')">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  if (visibleRows === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-msg empty-cell">No Finance records match the current search or filter.</td></tr>`;
  }

  const netProfit = grossIncome - totalExpenses;
  document.getElementById('monoGrossIncome').textContent = formatCurrency(grossIncome);
  document.getElementById('monoExpenses').textContent = formatCurrency(totalExpenses);

  const netEl = document.getElementById('monoNetIncome');
  netEl.textContent = formatCurrency(netProfit);
  netEl.className = netProfit >= 0 ? 'text-primary' : 'text-danger';

  updateFinanceChart();
}

function updateFinanceChart() {
  const yearFilter = document.getElementById('monoChartYearFilter')
    ? document.getElementById('monoChartYearFilter').value
    : String(currentYear);
  const viewFilter = document.getElementById('monoChartViewFilter')
    ? document.getElementById('monoChartViewFilter').value
    : 'both';
  const monthFilter = document.getElementById('monoChartMonthFilter')
    ? document.getElementById('monoChartMonthFilter').value
    : 'all';

  const yearLabelEl = document.getElementById('monoChartYearLabel');
  if (yearLabelEl) {
    yearLabelEl.textContent = yearFilter === 'all' ? 'All Years' : yearFilter;
  }

  const monthlyIncome = Array(12).fill(0);
  const monthlyExpense = Array(12).fill(0);

  FinanceRecords.forEach(item => {
    const [year, month] = (item.date || '').split('-');
    if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(month)) return;
    if (yearFilter !== 'all' && year !== yearFilter) return;

    const idx = parseInt(month, 10) - 1;
    if (idx >= 0 && idx < 12) {
      if (item.type === 'Income') monthlyIncome[idx] += item.amount;
      if (item.type === 'Expense') monthlyExpense[idx] += item.amount;
    }
  });

  const monthlyNet = monthlyIncome.map((inc, idx) => inc - monthlyExpense[idx]);
  const selectedIdx = monthFilter === 'all' ? null : parseInt(monthFilter, 10);

  const pickSeries = arr => (selectedIdx !== null ? [arr[selectedIdx]] : arr);
  const labels = selectedIdx !== null ? [ALL_MONTH_LABELS[selectedIdx]] : ALL_MONTH_LABELS;

  const datasets = [];
  if (viewFilter === 'both' || viewFilter === 'income') {
    datasets.push({
      label: 'Gross Income (₱)',
      data: pickSeries(monthlyIncome),
      backgroundColor: '#16a34a',
      borderRadius: 6,
      maxBarThickness: 46
    });
  }
  if (viewFilter === 'both' || viewFilter === 'expense') {
    datasets.push({
      label: 'Expenses / Cost (₱)',
      data: pickSeries(monthlyExpense),
      backgroundColor: '#e11d48',
      borderRadius: 6,
      maxBarThickness: 46
    });
  }
  if (viewFilter === 'net') {
    datasets.push({
      label: 'Net Profit (₱)',
      data: pickSeries(monthlyNet),
      backgroundColor: '#1ea672',
      borderRadius: 6,
      maxBarThickness: 46
    });
  }

  const ctx = document.getElementById('FinanceChart').getContext('2d');
  if (FinanceChartInstance) FinanceChartInstance.destroy();

  FinanceChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#16241d', font: { weight: '700', size: 12 } } }
      },
      scales: {
        x: { ticks: { color: '#5c7065', font: { size: 12, weight: '600' } }, grid: { color: '#e6f0ea' } },
        y: { ticks: { color: '#5c7065', font: { size: 12 } }, grid: { color: '#e6f0ea' } }
      }
    }
  });
}

// Initial render
updateYearBtnLabels();
updateScheduleSummaryPreview();
renderBills();