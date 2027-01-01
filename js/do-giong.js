/* Trang do-giong.html: thử nhanh nghe và nói, rồi đo 40 câu ở js/cau-do.js.
   Kết quả (chữ máy chép, đúng hay sai, mấy giây) nằm trong trình duyệt này, không có tiếng nói, tải về dạng CSV được. */
(() => {
  const $ = (i) => document.getElementById(i),
    E = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    KHO = 'knoi-do-giong',
    VUNG = { nam: 'Miền Nam', trung: 'Miền Trung', bac: 'Miền Bắc' },
    Y = { 2: ['không nặng lòng', 'nhẹ', 'vừa', 'nặng'] },
    nhanY = (q, y) => (y === null ? 'chưa hiểu' : q === 2 ? Y[2][y] : HOI[q].o[y]),
    giay = (x) => String(x).replace('.', ',') + ' giây';
  let vung = 'nam',
    L = [] /* [{nguoi, mien, on, i, loi, hieu, n, dung, giay}] */,
    i = 0,
    ban = 0,
    dungMay = 0;
  try {
    L = JSON.parse(localStorage.getItem(KHO)) || [];
  } catch {
    /* trình duyệt chặn bộ nhớ thì kết quả chỉ giữ tới khi tải lại trang */
  }
  const luu = () => {
    try {
      localStorage.setItem(KHO, JSON.stringify(L));
    } catch {
      /* như trên */
    }
  };
  const tieng = new Audio();
  const layTieng = async (text, region, slow) => {
    const r = await fetch('/api/smartvoice/say', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, region, slow }) });
    if (!r.ok) throw Object.assign(new Error((await r.json().catch(() => null))?.detail || 'Máy chủ báo lỗi ' + r.status), { ma: r.status });
    return r.blob();
  };
  const muc = (v) => ($('muc').style.transform = `scaleX(${Math.max(0.03, v)})`);
  const nghe = async () => {
    await THU_AM.mo();
    await THU_AM.tit();
    const r = await THU_AM.nghe({ muc, im: 2, cho: 8, dai: 30 });
    if (!r) throw new Error('Không nghe thấy tiếng nói.');
    return THU_AM.chep(r.wav);
  };
  /* một việc một lúc, để hai nút không giành micro */
  const chay = (nut, chu, viec, bao) => async () => {
    if (ban) return THU_AM.du();
    ban = 1;
    const cu = nut.textContent;
    nut.textContent = chu;
    try {
      await viec();
    } catch (e) {
      bao.innerHTML = `<span class="hi">${E(e.message)}</span>`;
    }
    THU_AM.dong();
    nut.textContent = cu;
    ban = 0;
  };

  /* ---- thử nhanh ---- */
  const MAU = ['Dạ, con đọc giọng này cho bà nghe nha.', loiDoc(1, 2), loiDoc(3, 3), loiPhieu({ com: { suat: 16, mon: 'mềm', bep: 'Bếp Cổng Phụ', ngay: 'Chủ nhật, ngày 3 tháng 1' }, xe: { gio: '15 giờ', noi: 'Đồng Xoài', ngay: 'Chủ nhật, ngày 3 tháng 1' }, tien: { k: 'thieu', tien: '2,6 triệu' } }), loiDon({ gio: '13:45', noi: 'Bù Đăng', ten: 'dì Tám', cho: 2 })];
  const TEN = ['Câu chào để nghe giọng', 'Câu hỏi về đi lại', 'Câu hỏi về ý dừng điều trị', 'Đọc phiếu cơm, xe, viện phí', 'Điểm đón kế tiếp, cho bác tài'];
  $('cau').innerHTML = TEN.map((t, k) => `<option value="${k}">${t}</option>`).join('');
  const veVung = () => ($('vung').innerHTML = Object.entries(VUNG).map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${vung === k}">${t}</button>`).join(''));
  $('vung').onclick = (e) => {
    if (!e.target.dataset.v) return;
    vung = e.target.dataset.v;
    veVung();
  };
  $('noi').onclick = chay($('noi'), 'Đang lấy giọng đọc', async () => {
    const t = Date.now(),
      chu = MAU[$('cau').value];
    $('noi-kq').textContent = '';
    const b = await layTieng(chu, vung, $('cham').checked);
    tieng.src = URL.createObjectURL(b);
    await tieng.play();
    $('noi-kq').innerHTML = `<b>Đang đọc, chờ VNPT ${giay(((Date.now() - t) / 1000).toFixed(1))}.</b> “${E(chu)}”`;
  }, $('noi-kq'));
  $('nghe').onclick = chay($('nghe'), 'Nói xong', async () => {
    $('nghe-kq').textContent = 'Nghe tiếng tít thì nói';
    const r = await nghe();
    $('nghe-kq').innerHTML = r.text ? `“${E(r.text)}”<small>VNPT chép trong ${giay(r.seconds)}, tiếng dài ${giay(r.length)}${r.urgent ? '. Máy nhận ra lời nguy cấp' : ''}</small>` : '<span class="hi">Có tiếng nhưng VNPT chưa nghe ra chữ. Câu chỉ có một chữ hay bị như vậy, nói trọn câu thì rõ hơn.</span>';
  }, $('nghe-kq'));

  /* ---- đo 40 câu ---- */
  const nguoi = () => $('nguoi').value.trim() || 'N1';
  const ghi = (ai, k, r) => {
    const c = CAU_DO[k],
      h = r.text ? hieuCauDo(c, r.text, r.urgent) : { y: null, n: '' },
      x = { ...ai, i: k, loi: r.text, hieu: h.n ? (h.n === 'nguy' ? 'lời nguy cấp' : 'cần cấp cứu') : nhanY(c.q, h.y), n: h.n, dung: chamCauDo(c, h) ? 1 : 0, giay: r.seconds };
    L = L.filter((o) => !(o.nguoi === x.nguoi && o.i === k));
    L.push(x);
    luu();
    return x;
  };
  const veCau = () => {
    const c = CAU_DO[i];
    $('thu-tu').textContent = `Câu ${i + 1} trên ${CAU_DO.length}, trả lời cho câu hỏi về ${['tiền viện phí', 'đi lại', 'trong lòng', 'ý dừng điều trị'][c.q]}`;
    $('doc-cau').textContent = c.t;
  };
  const veTong = () => {
    const nhom = Object.entries(L.reduce((o, x) => ((o[x.nguoi] ||= []).push(x), o), {})),
      dong = (ten, X) => {
        const nguy = X.filter((x) => CAU_DO[x.i].n),
          t = X.map((x) => x.giay).sort((a, b) => a - b);
        return `<tr><td data-l="Người đọc"><b>${E(ten)}</b></td><td data-l="Đã đọc">${X.length}/${CAU_DO.length}</td><td data-l="Hiểu đúng ý">${X.filter((x) => x.dung).length}/${X.length} (${Math.round((X.filter((x) => x.dung).length / X.length) * 100)}%)</td><td data-l="Sót lời nguy cấp" class="${nguy.some((x) => !x.n) ? 'hi' : ''}">${nguy.filter((x) => !x.n).length}/${nguy.length}</td><td data-l="Chờ VNPT">${giay(t[t.length >> 1])}</td></tr>`;
      };
    const that = L.filter((x) => !x.may);
    $('tong').innerHTML = L.length
      ? `<table class="stack"><thead><tr><th>Người đọc</th><th>Đã đọc</th><th>Hiểu đúng ý</th><th>Sót lời nguy cấp</th><th>Chờ VNPT</th></tr></thead><tbody>${nhom.map(([k, X]) => dong(`${k}, ${VUNG[X[0].mien]}${X[0].may ? ', giọng máy' : X[0].on ? ', chỗ ồn' : ''}`, X)).join('')}${that.length && new Set(that.map((x) => x.nguoi)).size > 1 ? dong('Cộng chung người thật', that) : ''}</tbody></table>${L.some((x) => !x.dung) ? `<details><summary>${L.filter((x) => !x.dung).length} câu chưa đúng</summary><ul>${L.filter((x) => !x.dung).map((x) => `<li><b>${E(CAU_DO[x.i].t)}</b><br><small>${E(x.nguoi)}: máy chép “${E(x.loi)}”, hiểu là ${E(x.hieu)}</small></li>`).join('')}</ul></details>` : ''}<p class="s">Mục tiêu: hiểu đúng ý từ 90%, dưới 80% thì chỉ dùng nút bấm. Sót lời nguy cấp phải là 0.</p>`
      : '<p class="s">Chưa có kết quả.</p>';
  };
  const ke = () => {
    i = (i + 1) % CAU_DO.length;
    veCau();
  };
  const bao = (x) => `<b class="${x.dung ? 'dgi-tot' : 'hi'}">${x.dung ? 'Đúng ý' : 'Chưa đúng'}.</b> Máy chép “${E(x.loi)}”, hiểu là ${E(x.hieu)}, trong ${giay(x.giay)}.`;
  $('do').onclick = chay($('do'), 'Đọc xong', async () => {
    $('do-kq').textContent = 'Nghe tiếng tít thì đọc';
    const x = ghi({ nguoi: nguoi(), mien: $('mien').value, on: $('on').checked ? 1 : 0 }, i, await nghe());
    $('do-kq').innerHTML = bao(x);
    veTong();
    if (x.loi) ke();
  }, $('do-kq'));
  $('bo').onclick = ke;
  /* giọng máy của VNPT đọc, VNPT chép lại: kiểm nhanh cả đường đi, không thay được người thật */
  const wav16 = async (blob) => {
    const b = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer());
    return THU_AM.goiWav([b.getChannelData(0)], b.sampleRate, 0, b.duration);
  };
  $('may').onclick = async () => {
    if (dungMay) return (dungMay = 2);
    if (ban) return;
    ban = dungMay = 1;
    const mien = $('mien').value,
      cu = $('may').textContent;
    for (let k = 0; k < CAU_DO.length && dungMay === 1; k++) {
      $('may').textContent = `Dừng, đang câu ${k + 1}`;
      try {
        const x = ghi({ nguoi: 'Máy ' + mien, mien, on: 0, may: 1 }, k, await THU_AM.chep(await wav16(await layTieng(CAU_DO[k].t, mien, false))));
        $('do-kq').innerHTML = bao(x);
        veTong();
      } catch (e) {
        $('do-kq').innerHTML = `<span class="hi">${E(e.message)}</span>`;
        if (e.ma !== 429 && !/hết lượt/.test(e.message)) break;
        await new Promise((r) => setTimeout(r, 15000));
        k--;
      }
      await new Promise((r) => setTimeout(r, 700));
    }
    $('may').textContent = cu;
    ban = dungMay = 0;
  };
  $('tai').onclick = () => {
    const o = (v) => `"${String(v).replace(/"/g, '""')}"`,
      a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [['Người', 'Giọng', 'Chỗ ồn', 'Giọng máy', 'Câu đọc', 'Máy chép', 'Máy hiểu', 'Đúng ý', 'Lời nguy cấp', 'Giây'], ...L.map((x) => [x.nguoi, VUNG[x.mien], x.on ? 'có' : '', x.may ? 'có' : '', CAU_DO[x.i].t, x.loi, x.hieu, x.dung ? 'đúng' : 'sai', CAU_DO[x.i].n ? (x.n ? 'bắt được' : 'SÓT') : '', x.giay])].map((r) => r.map(o).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'do-giong-k-noi.csv';
    a.click();
  };
  $('xoa').onclick = () => {
    L = [];
    i = 0;
    luu();
    veCau();
    veTong();
  };
  (async () => {
    try {
      const s = await (await fetch('/api/smartvoice/status')).json();
      $('che-do').textContent = s.hear.ready && s.say.ready ? `Đã nối VNPT, dùng khóa ${s.hear.keys}` : 'Chưa nối, còn thiếu ' + s.missing.join(', ');
    } catch {
      $('che-do').textContent = 'Không gọi được máy chủ';
    }
  })();
  veVung();
  veCau();
  veTong();
  window.DO_GIONG = { kq: () => L };
})();
