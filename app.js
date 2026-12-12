/* Контрольная Unit 1 — клиентская часть */
(() => {
  "use strict";

  const FAULTS = [
    "Ощущается плохое торможение автомобиля",
    "Без усилия проваливается педаль тормоза",
    "Разбился рассеиватель фары",
    "Не держит ручник",
    "Заблокировалось рулевое управление",
    "На ветровом стекле слишком широкая светозащитная полоса",
    "Ночью не горит левая фара",
    "Отвалился глушитель",
    "Засорились стеклоомыватели",
    "Не работает стеклоподъемник",
    "Потерт ремень безопасности",
    "Не работает стеклоочиститель водителя в дождь",
    "Стерся протектор шины легковушки до 1 мм",
    "На передней шине вздутие",
    "В июле купили машину с шипованной резиной",
    "Не работает звуковой сигнал (клаксон)",
    "Не блокируется ремень безопасности на заднем сидении",
    "Не работает указатель температуры охлаждающей жидкости",
    "Купил машину с зеркальной тонировкой на заднем стекле",
    "Черный дым из выхлопной трубы",
    "Искрит проводка",
    "Сломался механизм регулировки сидения водителя",
    "Ехали с прицепом, сломалось сцепное устройство",
    "На автомобиле не читается номер",
    "Руль люфтит в пределах 8 градусов",
  ];

  const NUMBERS = [
    "Скорость движения на автомагистрали",
    "Скорость движения на загородных дорогах",
    "Скорость движения в населённом пункте",
    "Скорость движения в прилегающих территориях",
    "Минимальная скорость движения на автомагистрали",
    "Остановка",
    "Стоянка",
    "Недостаточная видимость",
    "Штраф за отсутствие или ненадлежащий ОСАГО",
    "Штраф за неправильную тонировку",
    "Остаточная глубина рисунка протектора шин мототранспортных средств",
    "Остаточная глубина рисунка протектора шин легковых автомобилей",
    "Суммарный люфт в рулевом управлении",
    "Уклон для проверки стояночной тормозной системы автомобиля с полной нагрузкой",
    "Уклон для проверки стояночной тормозной системы автомобиля в снаряженном состоянии",
    "Минимальное светопропускание ветрового и передних боковых стекол",
    "Максимальная ширина светозащитной полосы",
    "Автомобилям больше какой массы нельзя занимать крайнюю левую полосу на автомагистрали?",
  ];

  const Q3_TERMS = [
    ["dark", "Тёмное время суток"],
    ["lowVis", "Недостаточная видимость"],
    ["limVis", "Ограниченная видимость"],
  ];
  const Q3_OPTIONS = {
    "А": "меньше 300 метров",
    "Б": "Ночь",
    "В": "Крутой поворот дороги в горах",
    "Г": "Ливень",
    "Д": "Выезд из двора, который заставлен грузовиками",
    "Е": "Время после вечерних сумерек",
  };
  const Q5_TERMS = [
    ["maxMass", "Разрешенная макс. масса"],
    ["curbMass", "Снаряженная масса"],
    ["actualMass", "Фактическая масса"],
  ];
  const Q5_OPTIONS = {
    "А": "Максимальная масса с грузом водителем и пассажирами",
    "Б": "Масса автомобиля с водителем и пассажиром",
    "В": "Масса пустого автомобиля с полным баком",
    "Г": "Масса автомобиля, разрешенная заводом – изготовителем",
    "Д": "Масса пустого автомобиля готового к движению",
    "Е": "Масса автомобиля с водителем",
  };
  const FAULT_GROUPS = {
    A: "Запрещается движение",
    B: "Можно ехать только до места стоянки или ремонта",
    C: "Можно нескоро отремонтировать",
  };

  const CONFIG = window.TEST_CONFIG || {};
  const STATIC_MODE = CONFIG.mode === "static" || /\.github\.io$/i.test(location.hostname);
  const TEACHER_EMAIL = CONFIG.teacherEmail || "";
  const SHEET_URL = CONFIG.submitUrl || "";
  const TOTAL = 49; // 6 + 25 + 18
  // Вес для прогресс-бара: рисунки 1 и 4 дают больше, пункты блока 2 — меньше.
  const WEIGHTS = { q1: 10, q2: 3, q3: 5, q4: 10, q5: 5, q6: 2, fault: 1, number: 1 };
  const WEIGHT_TOTAL =
    WEIGHTS.q1 + WEIGHTS.q2 + WEIGHTS.q3 + WEIGHTS.q4 + WEIGHTS.q5 + WEIGHTS.q6 +
    WEIGHTS.fault * 25 + WEIGHTS.number * 18;
  const state = { faults: {}, numbers: {}, lastId: null, lastPayload: null, pdfBlob: null, pdfPromise: null, slowSend: false };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------- render lists ---------------- */
  function renderFaults() {
    const host = $("#faultsList");
    host.innerHTML = FAULTS.map((text, i) => {
      const n = i + 1;
      return `
        <div class="fault" data-id="${n}">
          <span class="fault-num">${n}</span>
          <span class="fault-text">${escapeHtml(text)}</span>
          <div class="fault-btns" role="group" aria-label="Группа для пункта ${n}">
            <button type="button" class="fault-btn" data-group="A" aria-pressed="false" title="Запрещается движение">A</button>
            <button type="button" class="fault-btn" data-group="B" aria-pressed="false" title="Можно ехать только до места стоянки или ремонта">B</button>
            <button type="button" class="fault-btn" data-group="C" aria-pressed="false" title="Можно нескоро отремонтировать">C</button>
          </div>
        </div>`;
    }).join("");

    host.addEventListener("click", (e) => {
      const btn = e.target.closest(".fault-btn");
      if (!btn) return;
      const row = btn.closest(".fault");
      const id = row.dataset.id;
      const group = btn.dataset.group;
      const next = state.faults[id] === group ? null : group;
      if (next) state.faults[id] = next;
      else delete state.faults[id];
      $$(".fault-btn", row).forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.group === next));
      });
      updateProgress();
    });
  }

  function renderNumbers() {
    const host = $("#numbersList");
    host.innerHTML = NUMBERS.map((label, i) => {
      const n = i + 1;
      return `
        <div class="num-row">
          <label for="num${n}">${escapeHtml(label)}</label>
          <input id="num${n}" type="text" data-num="${n}" placeholder="значение" autocomplete="off">
        </div>`;
    }).join("");
    host.addEventListener("input", (e) => {
      if (e.target.matches("[data-num]")) updateProgress();
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  /* ---------------- drawing pads ---------------- */
  class DrawPad {
    constructor(root) {
      this.root = root;
      this.key = root.dataset.key;
      this.canvas = $("canvas", root);
      this.ctx = this.canvas.getContext("2d");
      this.color = "#14213d";
      this.width = 3;
      this.drawing = false;
      this.hasDrawing = false;
      this.photo = null;
      this.snapshots = [];
      this.bind();
      this.reset();
    }

    reset() {
      const { ctx, canvas } = this;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#eef3fa";
      ctx.lineWidth = 1;
      const step = 30;
      for (let x = step; x < canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = step; y < canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      this.hasDrawing = false;
      this.snapshots = [];
    }

    snapshot() {
      try {
        this.snapshots.push(this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height));
        if (this.snapshots.length > 18) this.snapshots.shift();
      } catch (e) { /* ignore */ }
    }

    pos(e) {
      return this.posXY(e.clientX, e.clientY);
    }

    posXY(clientX, clientY) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: (clientX - r.left) * (this.canvas.width / r.width),
        y: (clientY - r.top) * (this.canvas.height / r.height),
      };
    }

    begin(p) {
      this.snapshot();
      this.drawing = true;
      this.hasDrawing = true;
      this.ctx.beginPath();
      this.ctx.moveTo(p.x, p.y);
      updateProgress();
    }

    strokeTo(p) {
      const { ctx } = this;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.width;
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    bind() {
      const c = this.canvas;
      const isTouch = (e) => e.pointerType === "touch";
      c.addEventListener("pointerdown", (e) => {
        if (this.photo || isTouch(e)) return;
        e.preventDefault();
        this.begin(this.pos(e));
        c.setPointerCapture(e.pointerId);
      });
      c.addEventListener("pointermove", (e) => {
        if (!this.drawing || isTouch(e)) return;
        e.preventDefault();
        this.strokeTo(this.pos(e));
      });
      const stop = (e) => {
        if (isTouch(e)) return;
        this.drawing = false;
      };
      c.addEventListener("pointerup", stop);
      c.addEventListener("pointercancel", stop);
      c.addEventListener("pointerleave", stop);

      // Касания обрабатываем отдельно: так прокрутка страницы не перехватывает
      // линию, когда ведёшь пальцем сверху вниз.
      const point = (e) => e.touches[0] || e.changedTouches[0];
      c.addEventListener("touchstart", (e) => {
        if (this.photo || e.touches.length !== 1) return;
        e.preventDefault();
        const t = point(e);
        this.begin(this.posXY(t.clientX, t.clientY));
      }, { passive: false });
      c.addEventListener("touchmove", (e) => {
        if (!this.drawing || e.touches.length !== 1) return;
        e.preventDefault();
        const t = point(e);
        this.strokeTo(this.posXY(t.clientX, t.clientY));
      }, { passive: false });
      const touchStop = (e) => {
        if (!e.touches || e.touches.length === 0) this.drawing = false;
      };
      c.addEventListener("touchend", touchStop);
      c.addEventListener("touchcancel", touchStop);

      $$(".swatch", this.root).forEach((b) => {
        b.addEventListener("click", () => {
          this.color = b.dataset.color;
          $$(".swatch", this.root).forEach((x) => x.classList.toggle("is-active", x === b));
        });
      });
      const range = $("[data-width]", this.root);
      range.addEventListener("input", () => { this.width = Number(range.value); });

      $("[data-act=undo]", this.root).addEventListener("click", () => {
        const s = this.snapshots.pop();
        if (s) this.ctx.putImageData(s, 0, 0);
        this.hasDrawing = this.snapshots.length > 0;
        updateProgress();
      });
      $("[data-act=clear]", this.root).addEventListener("click", () => {
        this.reset();
        updateProgress();
      });

      const input = $('input[type=file]', this.root);
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          this.photo = await fileToDataUrl(file);
          this.root.classList.add("has-photo");
          this.canvas.hidden = true;
          const prev = $(".photo-preview", this.root);
          prev.src = this.photo;
          prev.hidden = false;
          $(".photo-name", this.root).textContent = file.name;
          $("[data-act=remove-photo]", this.root).hidden = false;
          updateProgress();
        } catch (e) {
          openModal("Не удалось загрузить фото", "Попробуйте другой файл или нарисуйте схему на поле.", "Понятно");
        }
      });

      $("[data-act=remove-photo]", this.root).addEventListener("click", () => {
        this.photo = null;
        input.value = "";
        this.root.classList.remove("has-photo");
        this.canvas.hidden = false;
        const prev = $(".photo-preview", this.root);
        prev.hidden = true;
        prev.removeAttribute("src");
        $(".photo-name", this.root).textContent = "";
        $("[data-act=remove-photo]", this.root).hidden = true;
        updateProgress();
      });
    }

    labels() {
      return ($("[data-labels]", this.root).value || "").trim();
    }

    answered() {
      return Boolean(this.photo || this.hasDrawing || this.labels());
    }

    image() {
      if (this.photo) return this.photo;
      if (this.hasDrawing) return this.canvas.toDataURL("image/png");
      return null;
    }

    source() {
      if (this.photo) return "photo";
      if (this.hasDrawing) return "canvas";
      return null;
    }
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) return reject(new Error("not image"));
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const max = 1400;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#fff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  let pads = {};

  /* ---------------- progress ---------------- */
  const dndBoards = {};

  function initDnD() {
    $$(".dnd").forEach((board) => {
      const group = board.dataset.dnd;
      dndBoards[group] = board;
      const pool = $(".dnd-pool", board);
      const zones = $$(".dropzone", board);
      const targets = [pool, ...zones];
      let selected = null;

      const chips = () => $$(".chip", board);

      function setSelected(chip) {
        chips().forEach((c) => c.classList.remove("selected"));
        selected = chip || null;
        if (chip) chip.classList.add("selected");
      }

      function syncRemoves() {
        chips().forEach((ch) => {
          const btn = $(".chip-remove", ch);
          if (btn) btn.hidden = !ch.closest(".dropzone");
        });
      }

      function place(chip, target) {
        if (!chip || !target) return;
        target.appendChild(chip);
        chip.classList.remove("selected", "dragging");
        selected = null;
        syncRemoves();
        updateProgress();
      }

      board.addEventListener("dragstart", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        e.dataTransfer.setData("text/plain", chip.dataset.letter);
        e.dataTransfer.effectAllowed = "move";
        chip.classList.add("dragging");
      });
      board.addEventListener("dragend", (e) => {
        const chip = e.target.closest(".chip");
        if (chip) chip.classList.remove("dragging");
        targets.forEach((z) => z.classList.remove("over"));
      });

      targets.forEach((zone) => {
        zone.addEventListener("dragover", (e) => {
          e.preventDefault();
          zone.classList.add("over");
        });
        zone.addEventListener("dragleave", () => zone.classList.remove("over"));
        zone.addEventListener("drop", (e) => {
          e.preventDefault();
          zone.classList.remove("over");
          const letter = e.dataTransfer.getData("text/plain");
          const chip = chips().find((c) => c.dataset.letter === letter);
          if (chip) place(chip, zone);
        });
      });

      board.addEventListener("click", (e) => {
        const rm = e.target.closest(".chip-remove");
        if (rm) {
          e.preventDefault();
          place(rm.closest(".chip"), pool);
          return;
        }
        const chip = e.target.closest(".chip");
        if (chip) {
          setSelected(chip === selected ? null : chip);
          return;
        }
        const target = e.target.closest(".dropzone, .dnd-pool");
        if (target && selected) {
          place(selected, target);
          return;
        }
        const term = e.target.closest(".term-drop");
        if (term && selected) place(selected, $(".dropzone", term));
      });

      syncRemoves();
    });
  }

  function dndAnswers(group) {
    const board = dndBoards[group];
    const out = {};
    if (!board) return out;
    $$(".dropzone", board).forEach((zone) => {
      out[zone.dataset.term] = $$(".chip", zone).map((c) => c.dataset.letter);
    });
    return out;
  }

  function dndComplete(group) {
    const board = dndBoards[group];
    if (!board) return false;
    return $$(".dnd-pool .chip", board).length === 0;
  }

  function counts() {
    const done = [
      [WEIGHTS.q1, pads.q1 && pads.q1.answered()],
      [WEIGHTS.q2, Boolean($('input[name="q2"]:checked'))],
      [WEIGHTS.q3, dndComplete("q3")],
      [WEIGHTS.q4, pads.q4 && pads.q4.answered()],
      [WEIGHTS.q5, dndComplete("q5")],
      [WEIGHTS.q6, Boolean(($("[data-q6]").value || "").trim())],
    ];
    const chapter = done.filter(([, ok]) => ok).length;

    const faults = Object.keys(state.faults).length;
    const numbers = $$("[data-num]").filter((i) => i.value.trim() !== "").length;
    const weighted =
      done.reduce((sum, [weight, ok]) => sum + (ok ? weight : 0), 0) +
      faults * WEIGHTS.fault + numbers * WEIGHTS.number;
    return { chapter, faults, numbers, total: chapter + faults + numbers, weighted };
  }

  function updateProgress() {
    const c = counts();
    $$(".tab-count").forEach((el) => {
      const key = el.dataset.count;
      const max = key === "chapter" ? 6 : key === "faults" ? 25 : 18;
      el.textContent = `${c[key]}/${max}`;
    });
    $$(".block-stat b").forEach((el) => {
      el.textContent = c[el.dataset.count];
    });
    const pct = Math.round((c.weighted / WEIGHT_TOTAL) * 100);
    $("#progressText").textContent = `${c.total} из ${TOTAL}`;
    $("#progressBar").style.width = pct + "%";
    $("#navBar").style.width = pct + "%";
    $("#progressBar").parentElement.title = "Прогресс с учётом веса заданий: рисунки 1 и 4 весят больше, пункты блока 2 — меньше";
  }

  /* ---------------- submit ---------------- */
  function collectAnswers() {
    return {
      q1: { labels: pads.q1.labels(), image: pads.q1.image(), source: pads.q1.source() },
      q2: $('input[name="q2"]:checked')?.value || null,
      q3: dndAnswers("q3"),
      q4: { labels: pads.q4.labels(), image: pads.q4.image(), source: pads.q4.source() },
      q5: dndAnswers("q5"),
      q6: ($("[data-q6]").value || "").trim(),
      faults: { ...state.faults },
      numbers: Object.fromEntries(
        $$("[data-num]").map((i) => [i.dataset.num, i.value.trim()])
      ),
    };
  }

  function buildPayload() {
    return {
      student: {
        name: ($("#studentName").value || "").trim(),
      },
      answers: collectAnswers(),
      clientTime: new Date().toISOString(),
    };
  }

  function validateStudent(payload) {
    if (!payload.student.name) {
      openModal("Укажите имя", "Без имени и фамилии преподаватель не сможет найти вашу работу.", "Понятно", () => {
        $("#studentName").focus();
      });
      return false;
    }
    return true;
  }

  function submitFlow() {
    const payload = buildPayload();
    if (!validateStudent(payload)) return;
    const c = counts();
    const left = TOTAL - c.total;
    const finish = () => {
      if (!STATIC_MODE) return doSubmit(payload);
      if (!SHEET_URL) {
        openModal(
          "Приём ответов ещё не подключён",
          "Преподаватель настраивает таблицу ответов. Попробуйте позже.",
          "Понятно",
          null,
          ""
        );
        return;
      }
      return submitToSheet(payload);
    };
    if (left > 0) {
      openModal(
        "Остались незаполненные задания",
        `Не отвечено: ${left}. Можно отправить и так — преподаватель увидит, какие задания пропущены.`,
        "Отправить всё равно",
        finish,
        "Вернуться"
      );
      return;
    }
    finish();
  }

  async function doSubmit(payload) {
    setLoading(true);
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Сервер отклонил работу");
      state.lastId = data.id;
      state.lastPayload = payload;
      showSuccess(data.id, payload.student);
    } catch (err) {
      state.lastPayload = payload;
      openModal(
        "Не удалось отправить",
        "Сервер недоступен. Сохраните копию ответов в PDF и отправьте её преподавателю.",
        "Сохранить PDF",
        () => downloadPdf(payload),
        "Закрыть"
      );
    } finally {
      setLoading(false);
    }
  }

  function setLoading(on, label = "Отправляем…") {
    $$(".js-submit").forEach((b) => {
      b.disabled = on;
      if (on) {
        if (!b.dataset.old) b.dataset.old = b.textContent;
        b.textContent = label;
      } else if (b.dataset.old) {
        b.textContent = b.dataset.old;
        delete b.dataset.old;
      }
    });
  }

  function showSuccess(id, student) {
    $("#quiz").hidden = true;
    $(".topnav").hidden = true;
    $(".stickybar").hidden = true;
    const box = $("#success");
    box.hidden = false;
    $("#successTitle").textContent = "Работа отправлена";
    $("#successLead").textContent = "Сохраните номер работы — по нему преподаватель найдёт ваши ответы.";
    $("#successId").hidden = false;
    $("#successId").textContent = id;
    $("#successName").textContent = student.name;
    $("#emailCopy").hidden = true;
    $("#successHint").textContent = "Откроется копия ответов — нажмите «Сохранить в PDF» и выберите «Сохранить как PDF».";
    window.scrollTo(0, 0);
    $("#downloadCopy").onclick = () => downloadPdf(state.lastPayload, id);
  }

  function buildAnswerHtml(payload, id) {
    const a = payload.answers || {};
    // Неразрывные пробелы: html2canvas теряет обычные пробелы в flex-заголовке.
    const nb = (v) => String(v ?? "").replace(/ /g, "\u00a0");
    const e = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
    const val = (v) => (v === undefined || v === null || v === "" ? "—" : e(v));
    const img = (src, alt) => src
      ? `<img src="${src}" alt="${e(alt)}">`
      : `<p class="muted">Рисунок не прикреплён.</p>`;
    const Q2_LABELS = { left: "Вариант 1", right: "Вариант 2", three: "Вариант 3" };
    const variant = Q2_LABELS[a.q2] || "—";
    const groups = (terms, options, answers) => terms.map(([key, label]) => {
      const raw = answers?.[key];
      const arr = Array.isArray(raw) ? raw : (raw ? [raw] : []);
      const text = arr.length ? arr.map((l) => `${l}) ${options[l] || ""}`).join("; ") : "—";
      return `<li><b>${e(label)}</b><span>${text}</span></li>`;
    }).join("");
    const faults = FAULTS.map((text, i) => {
      const g = a.faults?.[String(i + 1)] || "";
      return `<tr><td>${i + 1}</td><td>${e(text)}</td><td class="g">${g ? `${g} — ${e(FAULT_GROUPS[g] || "")}` : "—"}</td></tr>`;
    }).join("");
    const numbers = NUMBERS.map((label, i) => `
      <tr><td>${e(label)}</td><td class="num">${val(a.numbers?.[String(i + 1)])}</td></tr>`).join("");
    const base = new URL("./", location.href).href;
    const logo = `${base}img/logo.png`;
    const q2img = a.q2 && Q2_LABELS[a.q2]
      ? `<img class="choice" src="${base}img/q2_${a.q2}.png?v=2" alt="${variant}">`
      : "";
    const date = new Date().toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

    return `<!doctype html>
<html lang="ru"><head><meta charset="utf-8">
<title>Unit 1 — ${e(payload.student.name || "работа")}</title>
<style>
  @page { size: A4; margin: 14mm; }
  *{box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#14213d;margin:0;font-size:10.5pt;line-height:1.4}
  header{display:flex;align-items:center;gap:14px;border-bottom:2px solid #2563eb;padding-bottom:10px;margin-bottom:14px}
  header img{height:58px;width:auto}
  header h1{font-size:19pt;margin:0;line-height:1.1}
  header p{margin:3px 0 0;color:#60708a;font-size:9pt}
  h2{font-size:12.5pt;margin:16px 0 7px;color:#1d4ed8}
  h3{font-size:10.5pt;margin:10px 0 5px}
  .meta{color:#60708a;font-size:9pt;margin-bottom:6px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px}
  .box{border:1px solid #dbe4f2;border-radius:6px;padding:9px 11px;break-inside:avoid}
  .box p{margin:4px 0}
  .muted{color:#8a97ab;font-style:italic}
  ul.match{list-style:none;padding:0;margin:0}
  ul.match li{display:flex;gap:8px;justify-content:space-between;border-bottom:1px dashed #e3eaf5;padding:3px 0}
  ul.match li:last-child{border-bottom:0}
  ul.match b{font-weight:700}
  ul.match span{text-align:right;color:#33415c}
  img{max-width:100%;display:block;margin-top:5px;border:1px solid #e3eaf5;border-radius:4px}
  img.choice{max-height:58mm;margin:4px 0}
  table{width:100%;border-collapse:collapse;font-size:9.5pt}
  th,td{border-bottom:1px solid #e8eef8;padding:3px 5px;text-align:left;vertical-align:top}
  th{background:#f5f8fd;font-size:8.5pt;text-transform:uppercase;letter-spacing:.04em;color:#60708a}
  td.num{text-align:right;font-weight:700;white-space:nowrap}
  td.g{white-space:nowrap;font-size:9pt}
  footer{margin-top:18px;border-top:1px solid #dbe4f2;padding-top:8px;color:#8a97ab;font-size:8.5pt}
  .two{columns:2;column-gap:18px}
  .two table{break-inside:auto}
</style></head><body>
<header>
  <img src="${logo}" alt="Автошкола Проспект">
  <div>
    <h1>Контрольная&nbsp;работа&nbsp;·&nbsp;Unit&nbsp;1</h1>
    <p>${e(payload.student.name || "Без имени")} · ${nb(date)}${id ? ` ·&nbsp;№&nbsp;${e(id)}` : ""}</p>
  </div>
</header>

<h2>Глава 1</h2>
<div class="grid">
  <div class="box">
    <h3>1. Схема городской дороги</h3>
    <p>${val(a.q1?.labels)}</p>
    ${img(a.q1?.image, "Схема к заданию 1")}
  </div>
  <div class="box">
    <h3>2. Перекрёсток с двумя пересечениями</h3>
    <p>${e(variant)}</p>
    ${q2img}
  </div>
  <div class="box">
    <h3>3. Условия для терминов</h3>
    <ul class="match">${groups(Q3_TERMS, Q3_OPTIONS, a.q3 || {})}</ul>
  </div>
  <div class="box">
    <h3>4. Схема дороги с шестью полосами</h3>
    <p>${val(a.q4?.labels)}</p>
    ${img(a.q4?.image, "Схема к заданию 4")}
  </div>
  <div class="box">
    <h3>5. Массы</h3>
    <ul class="match">${groups(Q5_TERMS, Q5_OPTIONS, a.q5 || {})}</ul>
  </div>
  <div class="box">
    <h3>6. Обозначение вынужденной остановки</h3>
    <p>${val(a.q6)}</p>
  </div>
</div>

<h2>Неисправности по группам</h2>
<table><thead><tr><th>№</th><th>Неисправность</th><th>Группа</th></tr></thead><tbody>${faults}</tbody></table>

<h2>Цифры Первого зачёта</h2>
<table><tbody>${numbers}</tbody></table>

<footer>Unit 1 · ПДД · копия ответов ученика</footer>
</body></html>`;
  }

  async function renderPdfFrame(payload, id) {
    const base = new URL("./", location.href).href;
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;opacity:0;pointer-events:none";
    document.body.appendChild(frame);
    const loaded = new Promise((resolve) => { frame.onload = resolve; });
    const html = buildAnswerHtml(payload, id).replace(
      "</head>",
      `<script src="${base}lib/html2pdf.bundle.min.js"><\/script></head>`
    );
    frame.srcdoc = html;
    await loaded;
    const doc = frame.contentDocument;
    await Promise.all([...doc.images].map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())));
    const started = Date.now();
    while (!frame.contentWindow.html2pdf) {
      if (Date.now() - started > 25000) throw new Error("pdf-lib timeout");
      await new Promise((r) => setTimeout(r, 100));
    }
    return frame;
  }

  async function makePdf(payload, id) {
    const frame = await renderPdfFrame(payload, id);
    // На телефоне снижаем разрешение: PDF уходит с мобильного интернета.
    const small = window.matchMedia("(max-width: 640px)").matches;
    try {
      return await frame.contentWindow.html2pdf().set({
        margin: 8,
        image: { type: "jpeg", quality: small ? 0.86 : 0.92 },
        html2canvas: {
          scale: small ? 1.6 : 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      }).from(frame.contentDocument.body).outputPdf("blob");
    } finally {
      frame.remove();
    }
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result).split(",")[1] || "");
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }

  function pdfFileName(payload) {
    const name = String(payload?.student?.name || "работа").replace(/[\\/:*?"<>|]+/g, " ").trim();
    return `Unit 1 — ${name || "работа"}.pdf`;
  }

  async function savePdfCopy(payload, id) {
    if (!state.pdfBlob && state.pdfPromise) {
      try { await state.pdfPromise; } catch (e) { /* ignore */ }
    }
    if (!state.pdfBlob) {
      downloadPdf(payload, id);
      return;
    }
    const url = URL.createObjectURL(state.pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = pdfFileName(payload);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function makeId() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}-${Math.random().toString(16).slice(2, 8)}`;
  }

  function jsonpCheck(id) {
    return new Promise((resolve) => {
      const cb = "__pddCheck" + Math.random().toString(36).slice(2);
      const script = document.createElement("script");
      let settled = false;
      const finish = (result) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        script.remove();
        try { delete window[cb]; } catch (e) { /* ignore */ }
        resolve(result);
      };
      window[cb] = (res) => finish(res && res.found ? "found" : "missing");
      script.onerror = () => finish("error");
      const timer = setTimeout(() => finish("error"), 8000);
      const sep = SHEET_URL.includes("?") ? "&" : "?";
      script.src = `${SHEET_URL}${sep}id=${encodeURIComponent(id)}&callback=${cb}&t=${Date.now()}`;
      document.head.appendChild(script);
    });
  }

  // Спрашиваем таблицу, появилась ли строка с этой работой.
  async function waitForDelivery(id) {
    let answered = false;
    let errors = 0;
    for (let i = 0; i < 10; i++) {
      const result = await jsonpCheck(id);
      if (result === "found") return "found";
      if (result === "error") {
        if (++errors >= 3) return "unknown";
      } else {
        errors = 0;
        answered = true;
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    return answered ? "missing" : "unknown";
  }

  // PDF собираем и отправляем вторым запросом, когда ответы уже сохранены.
  function sendPdf(payload, id) {
    if (state.pdfPromise) return state.pdfPromise;
    state.pdfPromise = (async () => {
      try {
        const blob = await makePdf(payload, id);
        if (!blob || blob.size < 1000) return;
        state.pdfBlob = blob;
        const base64 = await blobToBase64(blob);
        await fetch(SHEET_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ id, pdfOnly: true, pdf: base64, clientTime: new Date().toISOString() }),
        });
        const hint = $("#successHint");
        if (hint && !state.slowSend) hint.textContent = "Копия ответов в PDF сохранена в таблице.";
      } catch (err) {
        console.warn("PDF не собран:", err);
      }
    })();
    return state.pdfPromise;
  }

  async function submitToSheet(payload, retryId) {
    const id = retryId || makeId();
    payload.id = id;
    delete payload.pdf;
    state.pdfBlob = null;
    state.pdfPromise = null;
    setLoading(true, "Отправляем…");
    // Ответы уходят сразу, без PDF — так работа доходит быстрее и надёжнее.
    // Apps Script принимает text/plain без preflight; ответ opaque, но запись создаётся.
    fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    }).catch(() => {});
    const delivery = await waitForDelivery(id);
    setLoading(false);
    if (delivery === "missing") {
      openModal(
        "Работа не дошла",
        "Сервер не подтвердил отправку. Проверьте интернет и попробуйте ещё раз: ответы сохранятся, повторная отправка не создаст дубль.",
        "Отправить ещё раз",
        () => submitToSheet(payload, id),
        "Скачать PDF",
        () => downloadPdf(payload)
      );
      return;
    }
    state.lastPayload = payload;
    state.lastId = id;
    state.slowSend = delivery === "unknown";
    showSheetSuccess(payload, id);
    sendPdf(payload, id);
  }

  function showSheetSuccess(payload, id) {
    $("#quiz").hidden = true;
    $(".topnav").hidden = true;
    $(".stickybar").hidden = true;
    const box = $("#success");
    box.hidden = false;
    $("#successTitle").textContent = "Работа отправлена";
    $("#successLead").textContent = "Ответы ушли преподавателю в таблицу.";
    $("#successId").hidden = false;
    $("#successId").textContent = id;
    $("#successName").textContent = payload.student.name;
    $("#emailCopy").hidden = true;
    $("#successHint").textContent = state.slowSend
      ? "Интернет отвечает медленно: если преподаватель не увидит работу, пришлите ему PDF по кнопке ниже."
      : state.pdfBlob
        ? "Копия ответов в PDF уже сохранена — её можно скачать по кнопке."
        : "Копию ответов можно скачать в PDF.";
    $("#downloadCopy").onclick = () => savePdfCopy(payload, id);
    window.scrollTo(0, 0);
  }

  function showStaticReady(payload) {
    state.lastPayload = payload;
    state.lastId = null;
    $("#quiz").hidden = true;
    $(".topnav").hidden = true;
    $(".stickybar").hidden = true;
    const box = $("#success");
    box.hidden = false;
    $("#successTitle").textContent = "Работа готова";
    $("#successLead").textContent = "Скачайте PDF с ответами и отправьте его преподавателю на почту.";
    $("#successId").hidden = true;
    $("#successName").textContent = payload.student.name;
    $("#emailCopy").hidden = false;
    $("#successHint").textContent = "PDF нужно прикрепить к письму вручную: сначала скачайте его, затем прикрепите файл в письме.";
    $("#downloadCopy").onclick = () => downloadPdf(payload);
    $("#emailCopy").onclick = () => {
      const email = (TEACHER_EMAIL || "").trim();
      if (!email || /example\.com$/i.test(email)) {
        openModal("Почта не указана", "В файле config.js укажите почту преподавателя в поле teacherEmail.", "Понятно");
        return;
      }
      const subject = `Контрольная Unit 1 — ${payload.student.name || "работа"}`;
      const body = [
        "Здравствуйте!",
        "Отправляю контрольную работу Unit 1.",
        `Ученик: ${payload.student.name || "—"}`,
        `Дата: ${new Date().toLocaleString("ru-RU")}`,
        "",
        "PDF с ответами прикреплён к письму.",
      ].join("\n");
      window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    window.scrollTo(0, 0);
  }

  function downloadPdf(payload, id = null) {
    const html = buildAnswerHtml(payload, id || state.lastId);
    const frame = $("#pdfFrame");
    frame.srcdoc = html;
    $("#pdfOverlay").hidden = false;
    document.body.classList.add("pdf-open");
  }

  function closePdf() {
    $("#pdfOverlay").hidden = true;
    $("#pdfFrame").srcdoc = "";
    document.body.classList.remove("pdf-open");
  }

  /* ---------------- modal ---------------- */
  let modalHandler = null;
  let modalCancelHandler = null;
  function openModal(title, body, confirmText = "Продолжить", onConfirm = null, cancelText = "Отмена", onCancel = null) {
    $("#modalTitle").textContent = title;
    $("#modalBody").textContent = body;
    $("#modalConfirm").textContent = confirmText;
    $("#modalCancel").textContent = cancelText;
    $("#modalCancel").hidden = !cancelText;
    modalHandler = onConfirm;
    modalCancelHandler = onCancel;
    $("#modal").hidden = false;
    $("#modalConfirm").focus();
  }
  function closeModal() {
    $("#modal").hidden = true;
    modalHandler = null;
    modalCancelHandler = null;
  }

  /* ---------------- init ---------------- */
  function init() {
    renderFaults();
    renderNumbers();

    $$(".drawing").forEach((root) => { pads[root.dataset.key] = new DrawPad(root); });
    initDnD();

    document.addEventListener("input", (e) => {
      if (e.target.matches("input, textarea, select")) updateProgress();
    });
    document.addEventListener("change", (e) => {
      if (e.target.matches("input, textarea, select")) updateProgress();
    });

    $$(".js-submit").forEach((b) => b.addEventListener("click", submitFlow));
    if (STATIC_MODE) {
      $$(".js-submit").forEach((b) => { b.textContent = "Завершить"; });
      const note = $("#submitNote");
      if (note) note.textContent = "Заполните имя, ответьте на задания и получите PDF для отправки преподавателю.";
    }

    $("#pdfClose").addEventListener("click", closePdf);
    $("#pdfPrint").addEventListener("click", () => {
      const frame = $("#pdfFrame");
      try { frame.contentWindow.focus(); frame.contentWindow.print(); } catch (e) { /* ignore */ }
    });

    $("#modalCancel").addEventListener("click", () => {
      const fn = modalCancelHandler;
      closeModal();
      if (fn) fn();
    });
    $("#modalConfirm").addEventListener("click", () => {
      const fn = modalHandler;
      closeModal();
      if (fn) fn();
    });
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#pdfOverlay").hidden) closePdf();
      if (e.key === "Escape" && !$("#modal").hidden) closeModal();
    });

    const sections = ["chapter", "faults", "numbers"].map((id) => document.getElementById(id));
    const tabs = $$(".tab");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
    sections.forEach((s) => io.observe(s));

    updateProgress();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
