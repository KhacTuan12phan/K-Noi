/* AI làm việc gì: công nghệ, số đo và phần nào còn mô phỏng. Nằm trong khu Về dự án. */

const TANG = [
  ['Đọc', 'Mô hình học máy đọc lời nói, câu trả lời và ảnh giấy tờ.', 'VNPT SmartVoice, SmartBot, SmartReader', 'Mô hình đọc tín hiệu do nhóm huấn luyện, đã chạy trên máy chủ'],
  ['Xét', 'Mạng tri thức tìm quyền lợi, quỹ, bếp và xe phù hợp. Được hay không đều có lý do.', `${Object.keys(TT.node_types).length} loại nút, ${Object.keys(TT.relations).length} loại quan hệ, có ngày hiệu lực`, 'Lưu trên PostgreSQL'],
  ['Xếp', 'Thuật toán xếp lịch bếp và chỗ trên xe, ai có điểm ưu tiên cao thì xếp trước.', 'Chấm điểm ưu tiên, dàn lịch bếp, ghép xe', 'OR-Tools CP-SAT'],
  ['Duyệt', 'Nhân viên xem lý do rồi quyết định. Máy không tự duyệt.', 'VNPT eKYC kiểm người đứng tên. Nút duyệt khóa tới khi giấy tờ được đối chiếu', 'Hỏi thẳng nơi cấp giấy'],
];
const DO = [
  ['Nhận ra ý muốn dừng điều trị', 'F1 0,81', 'dò từ khóa 0,40', '150 câu thử, khoảng tin cậy 95%: 0,68 đến 0,90'],
  ['Đọc cả bốn tín hiệu, tính trung bình', 'F1 0,75', 'dò từ khóa 0,53', '150 câu thử, khoảng tin cậy 95%: 0,68 đến 0,80. Còn báo nhầm 15/48 câu không có tín hiệu (31%)'],
  ['Chọn đúng điều khoản theo ngày khám', '20/20', 'tìm theo chữ 12/20', '20 tình huống, chưa tính lỗi đọc giấy tờ'],
  ['Dàn lịch bếp', '98,7%', 'lời giải tối ưu 100%', '60 lịch ngẫu nhiên, cùng số lần đổi ca'],
];
/* Lấy từ server/ml/report.md, đo lại thì sửa theo. Thứ tự: bắt đúng, báo nhầm, bỏ sót, đúng khi không báo. */
const NHAM = [
  ['Thiếu tiền điều trị', 23, 5, 14, 108],
  ['Khó đi lại', 23, 7, 5, 115],
  ['Đang nặng lòng', 17, 7, 9, 117],
  ['Có ý dừng điều trị', 25, 4, 8, 113],
];
/* mức | thang 10 | máy nghe ra điều gì | rồi làm gì. Khớp với js/doc-long.js */
const BANG_LONG = [
  ['Không nặng lòng', '0', 'Nhẹ nhõm, vui, yên tâm', 'Hỏi thăm mỗi tuần'],
  ['Nhẹ', '1 đến 3', 'Có lo, có buồn, nhưng chỉ thoáng qua hoặc đã đỡ', 'Hỏi thăm mỗi tuần'],
  ['Vừa', '4 đến 7', 'Lo nghĩ, buồn, khó ngủ, ăn không vô, mệt nản, thấy một mình', 'Nhân viên hỏi thêm khi gọi, giới thiệu người đồng bệnh'],
  ['Nặng', '8 đến 10', 'Thấy quá sức, hết hy vọng, muốn buông; hoặc nhiều dấu cùng lúc và kéo dài', 'Tham vấn viên gọi trong 24 giờ'],
  ['Nguy cấp', '', 'Nhắc tới cái chết hoặc làm đau mình', 'Dừng hỏi, báo khẩn, hiện nút gọi 115'],
];
const COT_LONG = ['Mức', 'Thang 10', 'Máy nghe ra điều gì', 'Rồi làm gì'];
const COT_NHAM = ['Tín hiệu', 'Bắt đúng', 'Báo nhầm', 'Bỏ sót', 'Đúng khi không báo'];

V.ai = () =>
  H('AI làm việc gì', 'Việc nào cần AI, việc nào chỉ cần luật tính, và phần nào trong bản chạy thử còn là mô phỏng.') +
  `<section><h2>Bốn API VNPT, mỗi API một việc</h2><p>Cả bốn đã tích hợp và gọi qua máy chủ của K-Nối, khóa không nằm ở trình duyệt.</p>${bonApi()}<p class="s">SmartReader và eKYC cùng đọc chữ trên ảnh nhưng không chồng nhau: giấy tùy thân thuộc eKYC, giấy còn lại thuộc SmartReader. SmartBot nghĩ câu trả lời bằng chữ, SmartVoice chỉ đọc câu đó lên.</p></section>
 <section><h2>Bốn tầng, từ lời nói tới gói hỗ trợ</h2><ol class="tang">${TANG.map((t) => `<li><h3>${t[0]}</h3><p>${t[1]}</p><dl><dt>Đã chạy</dt><dd>${t[2]}</dd><dt>Dự kiến thêm</dt><dd>${t[3]}</dd></dl></li>`).join('')}</ol><p style="margin-top:16px"><a href="#mang">Xem mạng tri thức của An Tâm</a></p></section>
 ${bangDoApi()}
 <section><h2>Kết quả đo phần K-Nối tự làm</h2><table class="stack"><thead><tr><th>Việc</th><th>K-Nối</th><th>So với</th><th>Đo trên</th></tr></thead><tbody>${DO.map((r) => `<tr>${r.map((x, i) => `<td data-l="${['Việc', 'K-Nối', 'So với', 'Đo trên'][i]}"${i === 1 ? ' style="white-space:nowrap"' : ''}>${i < 2 ? `<b>${x}</b>` : x}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="s" style="margin-top:8px">Câu thử và tình huống do nhóm tự soạn, chưa có lời người bệnh thật. Khoảng tin cậy 95% cho biết con số có thể xê dịch tới đâu nếu thử bằng câu khác; càng nhiều câu thử thì khoảng này càng hẹp. <a href="https://github.com/KhacTuan12phan/K-Noi/blob/main/server/ml/report.md">Bảng đầy đủ trên GitHub</a>.</p></section>
 <section><h2>AI đọc lời nói sai ở đâu</h2><p>Trong 150 câu thử, mô hình <b>báo nhầm 15/48</b> câu không có tín hiệu và <b>bỏ sót hoàn toàn 22/102</b> câu có tín hiệu. Vì vậy AI chỉ gợi ý, nhân viên gọi xác nhận rồi mới cập nhật hồ sơ.</p><table class="stack"><thead><tr>${COT_NHAM.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${NHAM.map((r) => `<tr>${r.map((x, i) => `<td data-l="${COT_NHAM[i]}">${i ? x : `<b>${x}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="s" style="margin-top:8px">Mỗi dòng đếm đủ 150 câu, một câu có thể mang nhiều tín hiệu. Nhãn chưa được người có chuyên môn rà soát.</p></section>
 <section><h2>Hỏi mở, máy tạm xếp mức, người chọn lại</h2><p>Người đang rối thì khó tự cho mình một con số. K-Nối hỏi một câu mở, gia đình kể sao cũng được. Máy tạm xếp mức và chỉ ra đúng chữ làm căn cứ, rồi nhân viên gọi và chọn lại cho đúng. Gia đình không thấy mức hay điểm nào.</p><table class="stack"><thead><tr>${COT_LONG.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${BANG_LONG.map((r) => `<tr>${r.map((x, i) => `<td data-l="${COT_LONG[i]}">${i ? x : `<b>${x}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table><p style="margin-top:14px"><b>Đo thử trên 40 câu lạ:</b> xếp đúng 17 câu, chưa hiểu 18 câu nên hỏi thêm hoặc chuyển nguyên lời cho nhân viên, xếp cao hơn 2 câu, thấp hơn 3 câu. Trong đó có 4 lời nguy cấp: máy nhận ra ngay 1, còn 3 câu phải hỏi thêm, không câu nào bị xếp thấp. Bản này mới dò cụm từ, nối SmartBot rồi sẽ đo lại.</p><p class="s" style="margin-top:8px">Câu thử soạn bằng AI, chưa có lời người bệnh thật. Bốn mức theo cách chia mà <a href="https://yhqs.vn/tcyhqs/article/download/346/260/1090">Bệnh viện Trung ương Quân đội 108</a> đã dùng. Trong <a href="https://www.jmir.org/2026/1/e91405">nghiên cứu trên 101 người bệnh ung thư ở Hàn Quốc</a>, mô hình ngôn ngữ chấm khá sát bác sĩ nhưng hay chấm cao hơn, và nhóm tác giả chưa coi đó là đủ để dùng trong lâm sàng. Thang 10 đã kiểm ở <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8559463">Bệnh viện K</a> là thang người bệnh tự chấm, nên mức do máy xếp không được coi là kết quả sàng lọc.</p></section>
 <section><h2>Mỗi bước dùng công nghệ gì</h2><table class="stack"><thead><tr><th>Bước</th><th>Công nghệ</th><th>Vào và ra</th><th>Khi AI không chắc</th><th>Mục tiêu đo ở MVP</th></tr></thead><tbody>${[
    [
      'Hỏi thăm',
      'VNPT SmartVoice nghe và đọc, luật dò cụm từ hiểu ý',
      'Giọng nói, nút bấm hoặc lời kể tự do, ra 4 câu trả lời có cấu trúc',
      'Nghe không rõ hai lần thì chuyển sang nút bấm hoặc gặp người thật',
      'Hiểu đúng ý từ 90% trên 200 câu thử, ba miền',
    ],
    [
      'Chấm điểm ưu tiên',
      'Luật có trọng số, sau thay bằng mô hình học từ dữ liệu viện',
      'Tiền, đường, tinh thần, lịch sử hẹn, ra điểm kèm lý do',
      'Nhân viên sửa được từng yếu tố',
      'Không bỏ sót quá 10% ca nhân viên cho là gấp',
    ],
    [
      'Đọc giấy tờ',
      'VNPT SmartReader đọc giấy, VNPT eKYC kiểm người',
      'Ảnh giấy tờ, ra trường dữ liệu kèm độ chắc',
      'Dưới 85% thì người đối chiếu',
      'Đúng từ 95% trường trên 50 bộ giấy tờ đã che',
    ],
    [
      'Rà quyền lợi',
      'Mạng ngữ nghĩa suy ra, LLM + RAG viết lời giải thích',
      'Hồ sơ, ra quyền lợi kèm điều khoản trích dẫn',
      'Không có trích dẫn thì không hiển thị',
      '100% gợi ý có nguồn',
    ],
    [
      'Bếp 0đ',
      'Dự báo số suất, tối ưu đổi ca',
      'Người nội trú, phiếu đã đăng ký, lịch bếp, ra đề nghị đổi ca',
      'Bếp từ chối thì tính lại',
      'Sai số dự báo dưới 15%, giảm một nửa số suất thiếu',
    ],
    [
      'Chuyến xe 0đ',
      'Mạng ngữ nghĩa lọc xe hợp lệ, thuật toán ghép chỗ',
      'Lịch hẹn, điểm đón, loại ghế, ra danh sách từng xe',
      'Không xếp được thì gọi thêm xe',
      'Dùng từ 80% số ghế',
    ],
    [
      'Báo cáo',
      'LLM viết nháp',
      'Số liệu đã đối soát, ra thư cho nhà tài trợ',
      'Số lấy từ hệ thống, LLM không tự tính',
      '0 con số sai lệch',
    ],
  ]
    .map(
      (r) =>
        `<tr>${r.map((x, i) => `<td data-l="${['Bước', 'Công nghệ', 'Vào và ra', 'Không chắc', 'Mục tiêu'][i]}">${i ? x : '<b>' + x + '</b>'}</td>`).join('')}</tr>`,
    )
    .join(
      '',
    )}</tbody></table><p class="s" style="margin-top:8px">Các mục tiêu là đề xuất, chưa phải kết quả đo.</p></section>
 <section class="cmp"><div><h2>Trợ lý nói thế này</h2><ul class="mv"><li>“Dạ con ghi lại rồi. Chuyện tiền để phòng tính cùng bà.”</li><li>“Dạ, con cảm ơn bà đã nói ra. Chị Thu sẽ gọi nói chuyện với bà.”</li><li>“Bà cứ đưa cháu vào viện đúng hẹn.”</li><li>“Dạ, chuyện thuốc con không dám trả lời thay bác sĩ.”</li></ul></div><div><h2>Trợ lý không nói thế này</h2><ul class="mv"><li>“Cố lên, phải mạnh mẽ chiến đấu!”</li><li>“Còn nhiều người khổ hơn bà.”</li><li>“Con hiểu cảm giác của bà.” Máy chưa từng trải qua thì không nên nói vậy.</li><li>Đoán bệnh, đoán thuốc, hứa khỏi bệnh.</li></ul></div></section>
 <p class="s">Chữ viết tay trong K-Nối chỉ dùng cho lời của người thật. Lời của máy luôn là chữ thường.</p>
 <section class="cmp"><div><h2>Chạy thật trong trang này</h2><ul class="mv"><li>Chấm điểm ưu tiên và xếp thứ tự ca</li><li><span>Suy ra quyền lợi BHYT, nguồn tiền, bếp và xe trên <a href="#mang">mạng tri thức</a></span></li><li>Tạm xếp mức nặng lòng từ lời kể, bằng cách dò cụm từ</li><li>Chia quỹ và so sánh hai cách ghép tiền</li><li>Dàn lịch bếp</li><li>Ghép chuyến xe</li><li>Kiểm căn cước và khuôn mặt của người đại diện, người góp từ 5 triệu, đại diện bếp và tài xế (VNPT eKYC), khi nhân viên nhập khóa. VNPT chưa đọc được bằng lái thì nhân viên chọn hạng theo bản gốc, K-Nối xét hạng có hợp với xe không</li><li>Đọc bảng kê viện phí, giấy hộ nghèo và giấy an toàn thực phẩm (VNPT SmartReader), khi máy chủ có khóa. Giấy mẫu thì kết quả soạn sẵn</li><li>Đối soát và số liệu báo cáo</li><li>Nhắn qua lại với chị Thu là người thật; máy chỉ nghe trong lúc chờ và viết nháp khi chị bấm. Bản thử chuyền tin giữa các cửa sổ cùng máy</li><li><span>Nghe bà nói, đọc lại cho bà xác nhận, rồi mới ghi (VNPT SmartVoice), khi máy chủ có khóa. <a href="do-giong.html">Thử và đo giọng nói</a></span></li><li>Khung Hỗ trợ của mọi vai và giọng đọc nữ ba miền (VNPT), khi máy chủ có khóa; chưa có thì dùng câu soạn sẵn. Lời nguy cấp, thuốc men, hỏi về người khác thì luật chặn đưa tới người thật trước, không hỏi máy</li></ul><p class="s" style="margin-top:10px">Mô hình đọc tín hiệu chạy thật trên máy chủ trong mã nguồn, trang này chưa gọi tới.</p></div><div><h2>Còn mô phỏng, chờ gắn API</h2><ul class="mv"><li>Xếp mức nặng lòng bằng mô hình, hiện vẫn dò cụm từ</li><li>Viết lời giải thích quyền lợi và báo cáo nháp (LLM)</li></ul></div></section>
 <p class="s"><a href="#nhat-ky">Xem nhật ký xử lý</a> để biết từng thao tác chạy phần nào.</p>`;
