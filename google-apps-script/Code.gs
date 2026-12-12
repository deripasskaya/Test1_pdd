/**
 * Unit 1 — приём ответов из статического сайта в Google Таблицу.
 *
 * ВАЖНО: вставляйте код целиком, БЕЗ обёртки function myFunction() { ... }.
 * doGet и doPost должны быть функциями верхнего уровня, иначе Google
 * отвечает «Не удалось найти функцию скрипта: doGet».
 *
 * Как подключить:
 * 1. Создайте Google Таблицу.
 * 2. Расширения → Apps Script.
 * 3. Удалите код и вставьте этот файл.
 * 4. Сохраните, затем Развернуть → Новое развёртывание → Веб-приложение.
 *    Выполнять от имени: Я. Доступ: Все.
 * 5. Скопируйте URL, который заканчивается на /exec.
 * 6. Вставьте его в config.js сайта в поле submitUrl.
 */

const VERSION = "5";
const SHEET_NAME = "Ответы";
const FOLDER_NAME = "Unit1 ответы";

// Необязательно. Нужен только если скрипт создан отдельно, а не через
// «Расширения → Apps Script» внутри таблицы. Тогда вставьте ID таблицы.
const SPREADSHEET_ID = "";

const HEADERS = [
  "ID", "Дата", "Имя",
  "Q1 элементы", "Q1 рисунок",
  "Q2",
  "Q3 Тёмное", "Q3 Недостаточная", "Q3 Ограниченная",
  "Q4 элементы", "Q4 рисунок",
  "Q5 Разрешённая масса", "Q5 Снаряжённая масса", "Q5 Фактическая масса",
  "Q6",
  "Неисправности", "Цифры", "Оценка", "Комментарий", "PDF",
];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const id = String(data.id || "");
    const ss = openSheet_();
    const sheet = ensureSheet_(ss);
    const folder = getFolder_();

    // Второй запрос: только PDF к уже сохранённой работе.
    if (data.pdfOnly) {
      const rowIndex = findRow_(sheet, id);
      if (!rowIndex) return json_({ ok: false, error: "row not found" });
      const name = String(sheet.getRange(rowIndex, 3).getValue() || "работа");
      const pdf = savePdf_(folder, data.pdf, `Unit 1 — ${safeName_(name)} (${id})`);
      if (pdf) setPdfLink_(sheet, rowIndex, id, pdf);
      return json_({ ok: true, pdf: pdf, version: VERSION });
    }

    const a = data.answers || {};
    const name = String((data.student && data.student.name) || "").trim();
    if (!name) return json_({ ok: false, error: "no name" });

    // Повторная отправка с тем же ID не создаёт вторую строку.
    const existing = findRow_(sheet, id);
    if (existing) {
      return json_({ ok: true, id: id, row: existing, duplicate: true, version: VERSION });
    }

    const q1 = saveImage_(folder, a.q1 && a.q1.image, `${id || "work"}-q1`);
    const q4 = saveImage_(folder, a.q4 && a.q4.image, `${id || "work"}-q4`);
    // Старые страницы могли прислать PDF сразу — поддерживаем и это.
    const pdf = savePdf_(folder, data.pdf, `Unit 1 — ${safeName_(name)} (${id || "work"})`);

    const row = [
      data.id || "",
      new Date(),
      name,
      (a.q1 && a.q1.labels) || "",
      q1,
      ({ left: "Вариант 1", right: "Вариант 2", three: "Вариант 3" })[a.q2] || "",
      join_(a.q3 && a.q3.dark),
      join_(a.q3 && a.q3.lowVis),
      join_(a.q3 && a.q3.limVis),
      (a.q4 && a.q4.labels) || "",
      q4,
      join_(a.q5 && a.q5.maxMass),
      join_(a.q5 && a.q5.curbMass),
      join_(a.q5 && a.q5.actualMass),
      a.q6 || "",
      formatFaults_(a.faults),
      formatNumbers_(a.numbers),
      "",
      "",
      pdf,
    ];
    sheet.appendRow(row);

    const rowIndex = sheet.getLastRow();
    if (pdf) setPdfLink_(sheet, rowIndex, id, pdf);
    const rowUrl = `${ss.getUrl()}#gid=${sheet.getSheetId()}&range=A${rowIndex}`;
    try {
      MailApp.sendEmail(
        Session.getEffectiveUser().getEmail(),
        `Unit 1: ${name}`,
        `Новая работа.\n\nУченик: ${name}\nID: ${data.id || ""}\nТаблица: ${rowUrl}` +
          (pdf ? `\nPDF: ${pdf}` : "")
      );
    } catch (mailErr) {
      // Письмо не критично: ответы уже в таблице.
    }

    return json_({ ok: true, id: data.id || "", row: rowIndex, version: VERSION });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const id = String(p.id || "");
  if (id) {
    const ss = openSheet_();
    const sheet = ss.getSheetByName(SHEET_NAME);
    const res = { ok: true, found: !!(sheet && findRow_(sheet, id)), version: VERSION };
    const cb = String(p.callback || "").replace(/[^A-Za-z0-9_$.]/g, "");
    if (cb) {
      // JSONP: сайт спрашивает таблицу, дошла ли работа.
      return ContentService.createTextOutput(`${cb}(${JSON.stringify(res)})`)
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return json_(res);
  }
  return json_({ ok: true, service: "Unit1", version: VERSION });
}

function findRow_(sheet, id) {
  if (!id) return 0;
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const values = sheet.getRange(2, 1, last - 1, 1).getValues();
  const key = String(id);
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]) === key) return i + 2;
  }
  return 0;
}

function setPdfLink_(sheet, rowIndex, id, url) {
  sheet.getRange(rowIndex, HEADERS.length).setRichTextValue(
    SpreadsheetApp.newRichTextValue().setText("Открыть PDF").setLinkUrl(url).build()
  );
}

function openSheet_() {
  return SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  const header = sheet.getLastRow() === 0
    ? []
    : sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  if (header.join("|") !== HEADERS.join("|")) {
    // Пишем только строку заголовка. Строки с ответами не трогаем:
    // скрипт никогда не удаляет и не перезаписывает старые работы.
    // «1:60» больше не превращается в «2:00» из-за префикса «№» в тексте.
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  sheet.setFrozenRows(1);
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getFolder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function saveImage_(folder, dataUrl, name) {
  if (!dataUrl || typeof dataUrl !== "string") return "";
  const m = /^data:image\/(png|jpeg|jpg);base64,(.+)$/.exec(dataUrl);
  if (!m) return "";
  const mime = m[1] === "jpg" ? "image/jpeg" : `image/${m[1]}`;
  const ext = m[1] === "jpeg" || m[1] === "jpg" ? "jpg" : "png";
  const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), mime, `${name}.${ext}`);
  const file = folder.createFile(blob);
  // Ссылка на рисунок есть только в таблице. Если нужно, чтобы рисунок
  // открывался у всех по ссылке — раскомментируйте строку ниже.
  // file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return file.getUrl();
}

function safeName_(name) {
  return String(name || "работа").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "работа";
}

function savePdf_(folder, base64, name) {
  if (!base64 || typeof base64 !== "string") return "";
  const bytes = Utilities.base64Decode(base64);
  const blob = Utilities.newBlob(bytes, MimeType.PDF, `${name}.pdf`);
  const file = folder.createFile(blob);
  return file.getUrl();
}

function join_(value) {
  if (Array.isArray(value)) return value.join(", ");
  return value || "";
}

function formatFaults_(faults) {
  if (!faults) return "";
  const parts = [];
  for (let i = 1; i <= 25; i++) {
    const v = faults[String(i)];
    if (v) parts.push(`№${i}: ${v}`);
  }
  return parts.join("; ");
}

function formatNumbers_(numbers) {
  if (!numbers) return "";
  const parts = [];
  for (let i = 1; i <= 18; i++) {
    const v = numbers[String(i)];
    if (v) parts.push(`№${i}: ${v}`);
  }
  return parts.join("; ");
}
