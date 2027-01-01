/* Bốn dịch vụ VNPT trong K-Nối, mỗi dịch vụ một việc. Đây là chỗ duy nhất mô tả việc của chúng:
   trang "AI làm việc gì", nhật ký xử lý, mạng tri thức và lời đáp của trợ lý đều đọc từ đây.
   Sửa ở đây thì chạy node cong-cu/xuat-loi-dap.js để SmartBot biết cùng những điều đó.
   k: địa chỉ /api/<k>/status, cũng là mã nút trong server/knoi/data/ontology.json. */
const API_VNPT = [
  {
    k: 'smartvoice',
    ten: 'SmartVoice',
    viec: 'Nghe và nói',
    lam: ['Đọc to câu hỏi thăm, phiếu hỗ trợ và điểm đón theo xe', 'Chép lời bà nói thành chữ, đọc lại cho bà xác nhận', 'Gõ giúp vào ô nhắn tin bằng giọng nói'],
    khong: 'Không đoán cảm xúc qua giọng, không dùng giọng để xác thực, không bắt chước giọng người thân.',
    chot: 'Người nói nghe đọc lại và xác nhận',
    mang: 'Nghe ra tín hiệu từ lời nói',
  },
  {
    k: 'smartbot',
    ten: 'SmartBot',
    viec: 'Trả lời câu gõ tự do',
    lam: ['Trả lời theo từng vai ở mục Hỏi đáp', 'Lắng nghe trong lúc chờ chị Thu', 'Viết nháp lời nhắn cho nhân viên'],
    khong: 'Không quyết định ai được giúp, không nói về thuốc. Gặp lời nguy cấp thì chuyển người thật.',
    chot: 'Nhân viên sửa bản nháp rồi mới gửi',
    mang: 'Trực trong lúc chờ người thật',
  },
  {
    k: 'smartreader',
    ten: 'SmartReader',
    viec: 'Đọc giấy, không phải giấy tùy thân',
    lam: ['Bảng kê viện phí', 'Giấy hộ nghèo, hộ cận nghèo', 'Giấy an toàn thực phẩm của bếp'],
    khong: 'Không kết luận giấy thật hay giả, không đọc bệnh án, không đọc căn cước.',
    chot: 'Nhân viên đối chiếu bản gốc; giấy của bếp do cán bộ an toàn thực phẩm duyệt',
    mang: 'Đọc giấy tờ và khoản phải trả',
  },
  {
    k: 'ekyc',
    ten: 'eKYC',
    viec: 'Kiểm đúng người',
    lam: ['Đọc căn cước; bằng lái còn đang thử', 'Xét giấy tờ và chân dung là thật hay chụp lại', 'So khuôn mặt với ảnh trên giấy tờ'],
    khong: 'Không tự duyệt ai. Chỉ dùng cho người đại diện gia đình, người góp từ 5 triệu, đại diện bếp và người lái xe.',
    chot: 'Nhân viên xem cảnh báo và bản gốc rồi mới xác minh',
    mang: 'Kiểm người đứng tên xe, bếp và người góp',
  },
];

/* mỗi bước trong câu chuyện của An Tâm (js/kich-ban-demo.js) dùng API nào. Câu chuyện chạy bằng dữ liệu mẫu, không gọi VNPT */
const API_BUOC = [
  'VNPT SmartVoice đọc câu hỏi và chép lời bà',
  'VNPT SmartReader đọc bảng kê và giấy hộ cận nghèo',
  'VNPT eKYC kiểm căn cước của bà',
  '',
  'VNPT SmartVoice đọc điểm đón cho bác tài',
  'VNPT eKYC kiểm người góp khi tổng từ 5 triệu',
  '',
];

/* máy chủ đang nối dịch vụ nào: hỏi một lần cho mỗi lần mở trang. 1 đã nối, 0 chưa nối, thiếu là đang hỏi */
const NOI_API = {};
const hoiNoiApi = () => {
  if (!document.querySelector('[data-noi]')) return;
  const ve = () =>
    document.querySelectorAll('[data-noi]').forEach((e) => {
      const x = NOI_API[e.dataset.noi],
        t = x === 1 ? 'Đang nối VNPT' : x === 0 ? 'Chưa nối, dùng kết quả soạn sẵn' : 'Đang hỏi máy chủ';
      if (e.dataset.so === String(x)) return;
      e.dataset.so = x;
      e.textContent = t;
      e.classList.toggle('co', x === 1);
    });
  ve();
  API_VNPT.filter((a) => !(a.k in NOI_API)).forEach(async ({ k }) => {
    NOI_API[k] = undefined;
    try {
      const r = await fetch(`/api/${k}/status`, { signal: AbortSignal.timeout(15000) }),
        j = r.ok ? await r.json() : {};
      NOI_API[k] = (k === 'ekyc' ? j.simulated === false : k === 'smartvoice' ? j.hear?.ready && j.say?.ready : j.ready) ? 1 : 0;
    } catch {
      NOI_API[k] = 0;
    }
    ve();
  });
};
const danhSach = (L) => `<ul>${L.map((x) => `<li>${x}</li>`).join('')}</ul>`;
/* bốn thẻ: việc làm, việc không làm, ai chốt */
const bonApi = () =>
  `<div class="bon-api">${API_VNPT.map(
    (a) => `<article class="${a.k}"><header><h3>VNPT ${a.ten}</h3><span data-noi="${a.k}">Đang hỏi máy chủ</span></header><p><b>${a.viec}</b></p>${danhSach(a.lam)}<dl><dt>Không làm</dt><dd>${a.khong}</dd><dt>Ai chốt</dt><dd>${a.chot}</dd></dl></article>`,
  ).join('')}</div>`;
/* nhật ký: mỗi dịch vụ đã chạy thật mấy lần trong phiên này */
const demApi = () =>
  `<section><h2>Bốn API VNPT trong phiên này</h2><table class="stack"><thead><tr><th>API</th><th>Việc</th><th>Chạy thật</th><th>Mô phỏng</th></tr></thead><tbody>${API_VNPT.map((a) => {
    const L = S.log.filter((l) => l.m === a.ten),
      that = L.filter((l) => l.r).length;
    return `<tr><td data-l="API"><b>${a.ten}</b></td><td data-l="Việc">${a.viec}</td><td data-l="Chạy thật">${that} lần</td><td data-l="Mô phỏng">${L.length - that} lần</td></tr>`;
  }).join('')}</tbody></table><p class="s">Số này đếm từ lúc mở trang, dùng tới đâu đếm tới đó. Mô phỏng là bước trong câu chuyện mẫu, không gọi VNPT. <a href="#ai">Xem mỗi API làm gì và không làm gì</a></p></section>`;
if (typeof module !== 'undefined') module.exports = { API_VNPT };
