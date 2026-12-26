/* Màn hình Bên trong AI, dành cho giám khảo. */

V.ai = () =>
  H('Bên trong AI', 'Chỗ nào cần AI, chỗ nào dùng luật tính được, và phần nào của prototype là mô phỏng.') +
  `<section><table class="stack"><thead><tr><th>Bước</th><th>Công nghệ</th><th>Vào và ra</th><th>Khi AI không chắc</th><th>Mục tiêu đo ở MVP</th></tr></thead><tbody>${[
    [
      'Hỏi thăm',
      'VNPT SmartVoice, SmartBot',
      'Giọng nói hoặc nút bấm, ra 4 câu trả lời có cấu trúc',
      'Hỏi lại một lần, rồi chuyển người thật',
      'Hiểu đúng ý từ 90% trên 200 câu thử, ba miền',
    ],
    [
      'Chấm nguy cơ',
      'Luật có trọng số, sau thay bằng mô hình học từ dữ liệu viện',
      'Tiền, đường, tinh thần, lịch sử hẹn, ra điểm kèm lý do',
      'Nhân viên sửa được từng yếu tố',
      'Không bỏ sót quá 10% ca nhân viên cho là gấp',
    ],
    [
      'Đọc giấy tờ',
      'VNPT SmartReader, eKYC',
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
      'Ghép chuyến có ràng buộc',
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
 <section class="cmp"><div><h2>Trợ lý nói thế này</h2><ul class="mv"><li>“Dạ, em ghi lại rồi. Chuyện tiền để phòng cùng tính với chị.”</li><li>“8 trên 10 là nặng lắm. Cảm ơn chị đã nói ra.”</li><li>“Chị cứ vào viện đúng hẹn.”</li><li>“Câu này em không trả lời thay bác sĩ được.”</li></ul></div><div><h2>Trợ lý không nói thế này</h2><ul class="mv"><li>“Cố lên, phải mạnh mẽ chiến đấu!”</li><li>“Còn nhiều người khổ hơn chị.”</li><li>“Em hiểu cảm giác của chị.” Máy thì không trải qua được.</li><li>Đoán bệnh, đoán thuốc, hứa khỏi bệnh.</li></ul></div></section>
 <p class="s">Chữ viết tay trong K-Nối chỉ dùng cho lời của người thật. Lời của máy luôn là chữ thường.</p>
 <section class="cmp"><div><h2>Chạy thật trong trang này</h2><ul class="mv"><li>Chấm nguy cơ và xếp thứ tự ca</li><li>Suy ra quyền lợi BHYT, nguồn tiền, bếp và xe trên <a href="#mang">mạng tri thức</a></li><li>Chia quỹ và so sánh hai cách ghép tiền</li><li>Dàn lịch bếp</li><li>Ghép chuyến xe</li><li>Đối soát và số liệu báo cáo</li></ul></div><div><h2>Đang mô phỏng, chờ gắn API</h2><ul class="mv"><li>Chép lời tin thoại (SmartVoice)</li><li>Hiểu câu trả lời tự do (SmartBot)</li><li>Đọc ảnh giấy tờ (SmartReader)</li><li>Xác thực tài xế (eKYC)</li><li>Viết lời giải thích quyền lợi và báo cáo nháp (LLM)</li></ul></div></section>
 <section><h2>Nhật ký xử lý</h2><div class="log">${S.log
   .slice(0, 20)
   .map(
     (l) =>
       `<div>${l.t} <b>${l.m}</b><span class="tag">${l.r ? 'chạy thật' : 'mô phỏng'}</span><br>${E(l.i)}: ${E(l.o)}</div>`,
   )
   .join('')}</div></section>`;
