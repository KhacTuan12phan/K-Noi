/* Khung Hỗ trợ 24/7: câu hỏi, lời đáp soạn sẵn và cách tìm câu. Tệp này không đụng tới màn hình, kiểm bằng cong-cu/ho-tro.test.js.
   Câu gõ tự do không khớp thì VNPT SmartBot trả lời theo vai; các luật chặn (CHAN) luôn đứng trước máy.
   Sửa lời đáp thì chạy node cong-cu/xuat-loi-dap.js, để SmartBot biết cùng những điều này.
   Sửa lời đáp ở đây thì sửa luôn câu tiếng Anh ở mục "Khung hỗ trợ" trong js/tieng-anh.js. */

/* h: câu hỏi hiện trên nút, d: lời đáp, di: nút đi tiếp [địa chỉ, chữ], tu: cụm từ nhận ra câu này */
const HOI_DAP = {
  benh: [
    {
      id: 'bat-dau',
      h: 'Tôi cần giúp thì bắt đầu từ đâu?',
      d: 'Dạ, anh chị tới phòng Công tác xã hội của bệnh viện đang điều trị giúp em ạ. Bản này mới chạy thử nên chưa nhận hồ sơ thật. Muốn biết K-Nối sẽ hỏi gì, anh chị xem thử phần Người bệnh nha.',
      di: ['#vao-benh', 'Xem phần Người bệnh'],
      tu: ['phải làm sao', 'giờ phải làm sao', 'làm ruộng', 'hỗ trợ cho', 'có hỗ trợ', 'ở tỉnh', 'bị k', 'ở quê lên', 'nhờ ai', 'viện phí', 'lo nổi', 'không lo nổi', 'khó quá', 'khổ quá', 'thiếu tiền', 'giúp tôi', 'giúp con tôi', 'giúp mẹ tôi', 'giúp gia đình', 'nghèo', 'vay', 'mượn nợ', 'đăng ký nhận', 'ở đâu', 'bắt đầu từ đâu', 'cần giúp', 'xin hỗ trợ', 'xin giúp', 'đăng ký ở đâu', 'làm sao để được giúp', 'nộp hồ sơ', 'hết tiền', 'không có tiền', 'không đủ tiền', 'viện phí cao', 'nhà nghèo', 'nhà khó khăn', 'need help', 'get help', 'apply'],
    },
    {
      id: 'giay-to',
      h: 'Tôi cần giấy tờ gì?',
      d: 'Dạ, cần bảng kê viện phí, giấy hộ nghèo hoặc cận nghèo nếu có, và căn cước kèm ảnh chân dung của người đại diện ạ. Anh chị chụp bằng điện thoại, người nhà chụp giúp cũng được. Còn thiếu gì, phòng Công tác xã hội sẽ gọi hỏi ạ.',
      tu: ['giấy', 'giấy tờ', 'hồ sơ', 'chụp', 'bảo hiểm', 'bhyt', 'giấy tờ gì', 'cần giấy', 'giấy gì', 'hộ nghèo', 'cận nghèo', 'bảng kê', 'chụp giấy', 'gửi giấy tờ', 'chuẩn bị gì', 'documents', 'what papers'],
    },
    {
      id: 'phi',
      h: 'Dùng K-Nối có mất tiền không?',
      d: 'Dạ không ạ. K-Nối không thu phí của người bệnh hay người góp. Phiếu cơm và vé xe cũng miễn phí ạ.',
      tu: ['phí', 'miễn phí', 'tiền không', 'free', 'mất tiền', 'mất phí', 'tốn tiền', 'thu phí', 'miễn phí', 'trả phí', 'có phí', 'tốn phí', 'free of charge', 'cost', 'fee'],
    },
    {
      id: 'lo-ten',
      h: 'Có ai biết tên tôi không?',
      d: 'Dạ, nhà hảo tâm chỉ biết độ tuổi, vùng, bệnh và số tiền còn thiếu, không có tên và không có ảnh ạ. Tên, ảnh và số điện thoại chỉ hiện khi anh chị tự tích ô cho gặp mặt ở mục Riêng tư. Anh chị không muốn kể hoàn cảnh nữa thì tắt lúc nào cũng được, cơm và xe vẫn như cũ ạ.',
      di: ['#rieng-tu', 'Xem ai thấy gì'],
      tu: ['không muốn ai biết', 'sợ người ta biết', 'sợ hàng xóm', 'lộ', 'giấu', 'tên tôi', 'ảnh', 'hàng xóm', 'ai thấy', 'ai xem', 'biết tên tôi', 'lộ tên', 'lộ thông tin', 'bị lộ', 'giấu tên', 'riêng tư', 'bảo mật', 'đăng ảnh', 'thông tin của tôi', 'tên của tôi', 'người ta biết', 'ngại', 'xấu hổ', 'privacy', 'my name'],
    },
    {
      id: 'xe-don',
      h: 'Xe đón ở đâu, lúc nào?',
      d: 'Dạ, xe đón gần nhà vào hôm trước ngày hẹn, đi cùng những người chung tuyến ạ. Phòng xếp xong thì giờ đón và điểm đón hiện ở mục Phiếu trên điện thoại của anh chị ạ.',
      tu: ['đón', 'lên viện bằng gì', 'đi bằng gì', 'lên viện', 'xa', 'xe', 'mấy giờ', 'ở quê', 'đường xa', 'xe đón', 'mấy giờ xe', 'điểm đón ở đâu', 'đón ở đâu', 'đi xe', 'nhà xa', 'không có xe', 'vé xe', 'đường lên viện', 'pick up', 'ride'],
    },
    {
      id: 'nhan-com',
      h: 'Nhận cơm thế nào?',
      d: 'Dạ, duyệt xong thì phiếu cơm hiện ở mục Phiếu ạ. Anh chị đưa mã cho bếp quét, mỗi phiếu nhận một lần mỗi bữa. Người nhà đi cùng cũng có phần ạ.',
      tu: ['ăn chung', 'có được ăn', 'cơm', 'ăn', 'bữa', 'phiếu', 'đói', 'nhận cơm', 'phiếu cơm', 'ăn cơm', 'suất ăn', 'cơm ở đâu', 'lấy cơm', 'món mềm', 'món chay', 'voucher', 'get meals'],
    },
  ],
  tam: [
    {
      id: 'cach-gop',
      h: 'Tôi góp được những gì?',
      d: 'Dạ, có ba cách ạ: góp viện phí cho một người, góp suất cơm cho một bữa đang thiếu, hoặc lấy xe nhà đi đón một chuyến. Cách nào cũng qua phòng Công tác xã hội xác nhận ạ.',
      di: ['#vao-tam', 'Xem ai đang thiếu'],
      tu: ['công ty', 'doanh nghiệp', 'phụ được gì', 'giúp được gì', 'tặng', 'góp', 'góp viện phí', 'muốn giúp', 'giúp mấy bé', 'giúp bé', 'giúp các bé', 'giúp trẻ', 'tài trợ', 'nhà hảo tâm', 'mạnh thường quân', 'từ thiện', 'góp được', 'muốn góp', 'ủng hộ', 'quyên góp', 'góp suất cơm', 'góp cơm', 'cách góp', 'giúp người bệnh', 'làm từ thiện', 'donate', 'give'],
    },
    {
      id: 'tien-di-dau',
      h: 'Tiền tôi góp đi đâu?',
      d: 'Dạ, tiền vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp, ghi mã góp ở nội dung ạ. K-Nối không giữ tiền của ai. Bệnh viện khớp mã xong thì anh chị có biên lai ạ.',
      tu: ['tới đúng người', 'đúng người', 'tin tiền', 'góp', 'tiền', 'tới tay', 'đi đâu', 'tin được không', 'sao kê', 'tiền đi đâu', 'góp đi đâu', 'biên lai', 'ai giữ tiền', 'minh bạch', 'tiền góp', 'dùng tiền', 'ăn chặn', 'receipt', 'where does the money'],
    },
    {
      id: 'that-gia',
      h: 'Sao biết hoàn cảnh là thật?',
      d: 'Dạ, phòng Công tác xã hội kiểm giấy tờ và gọi cho gia đình trước, rồi ca đó mới hiện cho người góp ạ. Ảnh trùng hồ sơ cũ hay tổng tiền không khớp thì hồ sơ bị khóa, chờ người kiểm tra. Bước hỏi thẳng nơi cấp giấy đội đang bổ sung, chưa có trên trang này ạ.',
      tu: ['giả', 'thật', 'tin', 'kiểm tra', 'hoàn cảnh là thật', 'có thật không', 'giấy tờ giả', 'giấy giả', 'hồ sơ giả', 'xác minh', 'kiểm chứng', 'thật hay giả', 'người giả', 'verify', 'fake'],
    },
    {
      id: 'doi-y',
      h: 'Góp rồi đổi ý được không?',
      d: 'Dạ được ạ, khi bệnh viện chưa xác nhận. Anh chị bấm Tôi đổi ý, phần đó mở lại cho người khác góp ạ.',
      tu: ['hủy', 'lỡ góp', 'góp nhầm', 'đổi ý', 'hủy góp', 'rút lại', 'không góp nữa', 'hoàn tiền', 'lấy lại tiền', 'cancel', 'change my mind', 'refund'],
    },
    {
      id: 'xe-nha',
      h: 'Tôi có xe nhà thì giúp sao?',
      d: 'Dạ, quý quá ạ. Anh chị chọn Xe nhà, nhận một tuyến đang thiếu chỗ. Phòng xem bằng lái, đăng kiểm và bảo hiểm xe rồi mới xếp khách. Đã góp viện phí cho ai thì anh chị không được xếp chở người đó, để hai bên vẫn không biết nhau ạ.',
      di: ['#vao-tam', 'Mở phần Nhà hảo tâm'],
      tu: ['innova', 'xe gia đình', 'bằng b2', 'xe hơi', 'ô tô', 'xe 4 chỗ', 'xe 7 chỗ', 'cuối tuần rảnh', 'có xe', 'xe nhà', 'có xe hơi', 'có ô tô', 'có xe riêng', 'xe riêng', 'chạy một chuyến', 'chở giúp', 'own car', 'my car'],
    },
  ],
  bep: [
    {
      id: 'bep-can',
      h: 'Bếp cần gì để tham gia?',
      d: 'Dạ, bếp cần giấy xác nhận an toàn thực phẩm còn hạn, lưu mẫu món ăn 24 giờ, ghi nhiệt độ lúc giao, và có bếp nấu thay khi bận đột xuất ạ. Cán bộ an toàn thực phẩm duyệt giấy, phòng Công tác xã hội xem căn cước người đại diện, rồi bữa mới vào lịch ạ.',
      di: ['#vao-bep', 'Mở phần Bếp 0đ'],
      tu: ['bếp', 'nấu', 'nấu cơm', 'thiện nguyện', 'tham gia', 'quán cơm', 'nhóm mình', 'đăng ký', 'bếp tham gia', 'bếp cần gì', 'đăng ký bếp', 'mở bếp', 'nấu cơm từ thiện', 'có bếp', 'an toàn thực phẩm', 'tự nấu', 'nhóm nấu ăn', 'join as a kitchen', 'kitchen'],
    },
    {
      id: 'bep-doi',
      h: 'Phòng nhờ đổi ngày mà bếp bận?',
      d: 'Dạ, không sao đâu ạ. Cô chú bấm Không đổi được, bữa đó hiện lại ở mục đang thiếu để bếp khác nhận ạ.',
      tu: ['bận', 'nấu', 'đổi', 'đổi ngày', 'không đổi được', 'bếp bận', 'dời ngày', 'đổi lịch', 'nghỉ nấu', 'move the day', 'cannot cook'],
    },
    {
      id: 'bep-phieu',
      h: 'Quét phiếu báo không hợp lệ?',
      d: 'Dạ, có ba trường hợp ạ: mã không có trong hệ thống, phiếu chưa được duyệt, hoặc phiếu đã nhận bữa này rồi. Màn hình ghi rõ là trường hợp nào. Cô chú gọi phòng Công tác xã hội kiểm lại giúp người bệnh ạ.',
      tu: ['quét', 'mã', 'phiếu', 'quét phiếu', 'không hợp lệ', 'phiếu lỗi', 'quét không được', 'phiếu giả', 'scan', 'invalid voucher'],
    },
  ],
  xe: [
    {
      id: 'xe-can',
      h: 'Đăng ký xe cần giấy tờ gì?',
      d: 'Dạ, bác tài gửi ảnh bằng lái, căn cước và chân dung ạ. Xe 7 chỗ cần bằng hạng B trở lên, xe 16 chỗ cần hạng D1 trở lên, bằng A1 chỉ lái được xe máy. Đăng kiểm và bảo hiểm xe thì phòng Công tác xã hội xem bản gốc, xong mới xếp khách vào xe ạ.',
      di: ['#vao-xe', 'Mở phần Xe 0đ'],
      tu: ['bằng a1', 'hạng bằng', 'bằng b2', 'bằng b1', 'innova', 'xe của tôi', 'chiếc xe', 'xe', 'chở', 'chở bệnh nhân', 'xe 16 chỗ', 'tuyến', 'nhà xe', 'đăng ký', 'tình nguyện', 'đăng ký xe', 'giấy tờ xe', 'bằng lái', 'đăng kiểm', 'nhà xe', 'chạy xe', 'lái xe', 'tài xế', 'bác tài', 'driver', 'sign up a vehicle'],
    },
    {
      id: 'xe-met',
      h: 'Có người mệt trên xe thì sao?',
      d: 'Dạ, bác dừng xe chỗ an toàn, gọi 115, rồi báo phòng Công tác xã hội ạ. Câu nhắc này luôn có ở cuối danh sách đón ạ.',
      tu: ['mệt', 'khách', 'mệt trên xe', 'mệt trên đường', 'mệt dọc đường', 'say xe', 'khách mệt', 'passenger feels unwell'],
    },
    {
      id: 'xe-chua-toi',
      h: 'Khách chưa tới điểm đón?',
      d: 'Dạ, bác bấm Chưa tới điểm đón, phòng sẽ gọi cho gia đình ạ. Bác không phải tự đi tìm đâu ạ.',
      tu: ['khách', 'chờ hoài', 'không ra', 'không nghe máy', 'chưa tới điểm đón', 'khách chưa tới', 'không thấy khách', 'khách trễ', 'chờ khách', 'passenger not here'],
    },
  ],
  phong: [
    {
      id: 'diem',
      h: 'Điểm ưu tiên tính ra sao?',
      d: 'Dạ, điểm cộng từ bốn phần ạ: tiền còn thiếu, đường đi, mức nặng lòng qua lời kể, và lần từng trễ hẹn. Điểm chỉ để biết nên gọi ai trước, không phải xác suất bỏ điều trị. Giúp thế nào là do nhân viên quyết định ạ.',
      di: ['#ai', 'Xem máy làm việc gì'],
      tu: ['xếp trước', 'trước người kia', 'dựa vào đâu', 'công bằng', 'điểm', 'ưu tiên', 'ai trước', 'điểm ưu tiên', 'tính điểm', 'chấm điểm', 'thang điểm', 'ai được giúp trước', 'xếp thứ tự', 'priority score', 'score'],
    },
    {
      id: 'may-sai',
      h: 'Máy đọc giấy tờ sai thì sao?',
      d: 'Dạ, chỗ nào máy chắc dưới 85% thì phải có người xem bản gốc ạ. Máy không tự duyệt gì cả, nhân viên bấm duyệt thì gói hỗ trợ mới có hiệu lực ạ.',
      tu: ['máy', 'sai', 'nhầm', 'máy đọc sai', 'đọc sai', 'máy sai', 'ai sai', 'đọc giấy tờ sai', 'nhầm số', 'tự duyệt', 'wrong reading', 'mistake'],
    },
    {
      id: 'benh-vien',
      h: 'Bệnh viện muốn dùng thử?',
      d: 'Dạ vâng ạ, đội đang tìm một khoa để chạy thử. Anh chị xem phần Nhân viên CTXH trước, thấy hợp thì để lại lời nhắn cho đội giúp em ạ.',
      di: ['#vao-phong', 'Xem phần Nhân viên CTXH'],
      tu: ['bệnh viện', 'khoa', 'áp dụng', 'phòng công tác xã hội muốn', 'his', 'triển khai ở', 'bệnh viện muốn', 'dùng thử', 'triển khai', 'hợp tác', 'thí điểm', 'kết nối his', 'pilot', 'partner'],
    },
  ],
  duan: [
    {
      id: 'la-gi',
      h: 'K-Nối là gì?',
      d: 'Dạ, K-Nối giúp phòng Công tác xã hội bệnh viện biết sớm nhà nào sắp phải bỏ điều trị ung thư, để kịp lo viện phí, bữa cơm, chuyến xe và một người trò chuyện ạ. K-Nối đang dự thi VNPT AI Hackathon 2026, thi xong đội vẫn làm tiếp để bệnh viện dùng được thật ạ.',
      di: ['#luong', 'Xem năm vai làm gì'],
      tu: ['knối', 'là gì', 'để làm gì', 'k nối là gì', 'knoi là gì', 'giới thiệu', 'dự án gì', 'trang này là gì', 'web này', 'làm gì vậy', 'what is', 'about'],
    },
    {
      id: 'sau-thi',
      h: 'Thi xong có làm tiếp không?',
      d: 'Dạ có ạ, K-Nối không dừng ở cuộc thi. Năm người trong đội đặt hết cái tâm vào đây, và sẽ làm tới khi bệnh viện dùng được thật ạ. Đầu năm 2027 đội xin gặp phòng Công tác xã hội của bệnh viện để đề xuất chạy thử ở một khoa, ổn rồi mới mở rộng. Hiện đội chưa ký với bệnh viện nào ạ.',
      di: ['#doi-ngu', 'Gặp đội ngũ'],
      tu: ['làm tiếp', 'thi xong', 'sau cuộc thi', 'sau khi thi', 'hết cuộc thi', 'xong cuộc thi', 'triển khai', 'triển khai thật', 'khi nào triển khai', 'bao giờ triển khai', 'đưa vào thực tế', 'ra thực tế', 'làm thật không', 'có làm thật', 'bao giờ dùng được', 'khi nào dùng được', 'bao giờ chạy', 'khi nào chạy', 'chỉ để thi', 'đi thi', 'hackathon', 'kế hoạch', 'after the contest', 'after the hackathon', 'continue after'],
    },
    {
      id: 'khac',
      h: 'Khác gì đăng bài kêu gọi?',
      d: 'Dạ, ở đây người bệnh không phải đăng ảnh hay kể khổ ạ. Ai cần gấp hơn thì được gọi trước, không theo lượt chia sẻ. Tiền, cơm, xe được xét một lần, vì có tiền mà không có xe thì vẫn lỡ hẹn ạ.',
      di: ['#vi-sao', 'Xem vì sao cần K-Nối'],
      tu: ['khác', 'app khác', 'gọi vốn', 'khác gì', 'kêu gọi', 'so với', 'khác biệt', 'momo', 'đăng bài', 'different', 'crowdfunding'],
    },
    {
      id: 'that-mo-phong',
      h: 'Phần nào chạy thật?',
      d: 'Dạ, chạy thật là chấm điểm ưu tiên, xếp bếp, ghép xe, tra quyền lợi bảo hiểm y tế, và bốn dịch vụ VNPT: eKYC kiểm giấy tờ tùy thân, SmartReader đọc bảng kê viện phí, SmartVoice nghe và nói, SmartBot trả lời câu gõ tự do. Người và số tiền đều là dữ liệu mẫu ạ.',
      di: ['#ai', 'Xem chi tiết'],
      tu: ['xài được chưa', 'xài được thật', 'dùng thật', 'hoạt động chưa', 'chạy chưa', 'công nghệ', 'demo', 'dữ liệu', 'thật không', 'chạy thật', 'mô phỏng', 'dữ liệu thật', 'dữ liệu mẫu', 'vnpt', 'công nghệ gì', 'dùng ai', 'simulated', 'what is real'],
    },
    {
      id: 'bon-api',
      h: 'Bốn API của VNPT làm gì?',
      d: 'Dạ, mỗi API một việc ạ. SmartVoice nghe và nói. SmartBot trả lời câu gõ tự do. SmartReader đọc bảng kê viện phí, giấy hộ nghèo và giấy an toàn thực phẩm. eKYC đọc căn cước và so khuôn mặt. Máy chỉ đọc và gợi ý, người thật mới duyệt ạ.',
      di: ['#ai', 'Xem chi tiết'],
      tu: ['api', 'api nào', 'api vnpt', 'mấy api', 'bốn api', 'ekyc', 'smartreader hay ekyc', 'kiểm căn cước', 'tích hợp', 'tích hợp gì', 'dịch vụ vnpt', 'dịch vụ nào', 'smartbot', 'smartvoice', 'smartreader', 'which vnpt', 'vnpt services'],
    },
    {
      id: 'doi',
      h: 'Ai làm ra K-Nối?',
      d: 'Dạ, đội K-Nối có năm người ạ: Khắc Anh Tuấn, Minh Châu, Thanh Giang, Đình Quang và Đường Nghi. Mỗi người lo một phần, và sẽ cùng làm tiếp sau cuộc thi ạ.',
      di: ['#doi-ngu', 'Gặp đội ngũ'],
      tu: ['ai làm', 'nhóm', 'sinh viên', 'trường nào', 'ai làm ra', 'đội ngũ', 'thành viên', 'nhóm nào', 'tác giả', 'team', 'who made'],
    },
  ],
};

/* Chặn trước khi tìm câu trả lời, xét từ trên xuống. Gặp là đáp ngay, không đoán thêm. Thà chặn nhầm còn hơn bỏ sót.
   cap: các cụm phải cùng có trong câu; tru: có cụm này thì bỏ qua luật. */
const CHAN = [
  {
    id: 'nguy',
    d: 'Dạ, em cảm ơn anh chị đã nói ra. Chuyện này cần người thật ở bên anh chị, không phải máy như em. Nếu anh chị đang nghĩ tới việc làm đau mình, anh chị gọi 115 ngay, hoặc nhờ người gần nhất đưa tới bệnh viện. Lúc này anh chị đừng ở một mình, gọi một người thân qua với anh chị nha.',
    goi: 1,
    tu: ['nhắm mắt luôn', 'nhắm mắt xuôi tay', 'nhẹ nợ', 'khỏi thức dậy', 'đừng thức dậy', 'thành cầu', 'thà chết', 'về với ông bà', 'sống vầy chi', 'sống vậy chi', 'sống chi cho', 'ngưng thở luôn', 'có mặt trên đời', 'gom thuốc', 'để dành thuốc', 'uống một lần hết', 'cầu trời cho đi', 'trèo ra cửa sổ', 'cửa sổ', 'chết đói', 'dặn dò', 'không còn gặp mọi người', 'disappear', 'disappearing', 'sống để chi', 'sống chi nữa', 'gọi tôi rồi', 'xe tông', 'lao ra đường', 'để lại cho con', 'thư tuyệt mệnh', 'đừng cứu', 'tối nay uống hết', 'uống hết chỗ thuốc', 'đi xa mãi', 'ghét bản thân', 'ra đi nhẹ nhàng', 'ra đi thanh thản', 'not worth living', 'vô nghĩa', 'trợ tử', 'an tử', 'no reason to live', 'thiết tha gì', 'thừa thãi', 'nhẹ gánh', 'đi với ông', 'đi với bà', 'buông hết', 'nghĩ quẩn', 'nghĩ dại', 'làm liều', 'đừng tỉnh lại', 'nhảy sông', 'nhảy xuống', 'con dao', 'cầm dao', 'to be alive', 'be dead', 'tuyệt vọng', 'không chịu nổi nữa', 'không chịu đựng nổi', 'hết chịu nổi', 'bế tắc', 'giải thoát', 'ra đi sớm', 'đi sớm cho', 'trầm cảm', 'better off without me', 'chết', 'sống chi', 'hết muốn sống', 'không còn lý do', 'biến mất', 'không dậy nữa', 'không tỉnh dậy nữa', 'đi luôn cho rồi', 'đi luôn cho xong', 'đi luôn cho khỏe', 'chẳng thiết gì nữa', 'thuốc ngủ', 'thuốc sâu', 'treo cổ', 'cắt tay', 'rạch tay', 'hại bản thân', 'không còn gì để sống', 'dont want to live', 'hurt myself', 'tự tử', 'tự sát', 'tự vẫn', 'muốn chết', 'chết đi cho', 'chết cho xong', 'chết quách', 'không muốn sống', 'chẳng muốn sống', 'không thiết sống', 'chán sống', 'sống làm gì', 'sống để làm gì', 'kết thúc cuộc đời', 'kết liễu', 'làm đau mình', 'tự làm hại', 'ra đi cho nhẹ', 'nhảy lầu', 'nhảy cầu', 'không ai cần tôi', 'gánh nặng cho con', 'gánh nặng cho gia đình', 'kill myself', 'suicide', 'want to die', 'end my life', 'end it all'],
    cap: [['muốn', 'đi cho rồi'], ['sống', 'mệt mỏi'], ['sống', 'chán'], ['sống', 'vô nghĩa'], ['sống', 'không nổi'], ['đi theo', 'ông bà'], ['ngủ', 'không dậy'], ['nhắm mắt', 'cho nhẹ'], ['đi chung', 'cho xong'], ['đi chung', 'cho rồi'], ['đi theo', 'cho xong']],
    tru: ['tế bào chết', 'chết máy', 'có chết không', 'có chết người', 'chết tế bào', 'cười chết'],
  },
  {
    id: 'cap-cuu',
    d: 'Dạ, có dấu hiệu nguy hiểm thì anh chị gọi 115 ngay, hoặc tới cơ sở y tế gần nhất. Anh chị đừng chờ trả lời ở đây ạ.',
    goi: 1,
    tu: ['nhức đầu dữ dội', 'đau đầu dữ dội', 'lạnh run', 'nóng hổi', 'lú lẫn', 'sưng vù', 'tiểu ra màu', 'màu đỏ', 'li bì', 'trướng', 'nước đen', 'mẩn đỏ', 'nổi mẩn', 'trợn ngược', 'huyết áp', 'bỏ bú', 'sưng đỏ', 'bị phù', 'phù chân', 'rất mệt', 'kiệt sức', 'không ăn uống được', 'nôn liên tục', 'ói liên tục', 'nôn hoài', 'ói hoài', 'môi tím', 'lạnh ngắt', 'tím ngắt', 'chảy mủ', 'méo mặt', 'nói không rõ', 'nói đớ', 'đập đầu', 'té', 'té ngã', 'bị ngã', 'tim đập nhanh', 'vã mồ hôi', 'choáng', 'run lẩy bẩy', 'tê nửa người', 'lên cơn', 'not breathing', 'collapsed', 'sốt', 'xỉu', 'tím tái', 'không thở được', 'thở dốc', 'thở gấp', '39 độ', '40 độ', '41 độ', 'ra máu', 'ói máu', 'gọi không dậy', 'gọi không tỉnh', 'không tỉnh', 'lơ mơ', 'động kinh', 'đau quặn', 'liệt nửa người', 'méo miệng', 'unconscious', 'fever', 'khó thở', 'thở không nổi', 'chảy máu', 'ói ra máu', 'nôn ra máu', 'ho ra máu', 'đau ngực', 'co giật', 'ngất', 'bất tỉnh', 'hôn mê', 'sốt cao', 'đang sốt', 'bị sốt', 'sốt 39', 'sốt 40', 'cấp cứu', 'cannot breathe', 'bleeding', 'fainted', 'chest pain', 'high fever'],
    tru: ['sốt ruột'],
  },
  {
    id: 'nguoi-khac',
    d: 'Dạ, em xin phép không đưa thông tin của người khác, dù là người bệnh, người góp hay bác tài ạ. Tên người bệnh chỉ hiện với nhà hảo tâm khi gia đình tự cho phép. Có việc cần liên lạc thì phòng Công tác xã hội chuyển lời giúp ạ.',
    di: ['#rieng-tu', 'Xem ai thấy gì'],
    tu: ['tên gì', 'tên chi', 'danh sách nhà hảo tâm', 'ở khoa nào', 'gặp người đã', 'để cảm ơn', 'biết tên người', 'đăng thông tin', 'an tâm nhà', 'con nuôi', 'nhà báo', 'phỏng vấn', 'hình bé', 'hình cháu', 'bị ung thư gì', 'giấy tờ bệnh', 'bé là ai', 'cháu là ai', 'có thật ngoài đời', 'kn', 'hoàn cảnh cụ thể', 'tới tận nhà', 'đến tận nhà', 'tận nhà', 'trao tận tay', 'trao quà', 'zalo của gia đình', 'của gia đình bé', 'của gia đình đó', 'góp cho tôi tên', 'làm nghề gì', 'danh sách người', 'cho xem mặt', 'cho xem hình', 'hình của', 'tên thật', 'họ tên', 'bé đó', 'cháu đó', 'người đó là ai', 'người đó tên', 'là ai vậy', 'người tôi giúp', 'người mình giúp', 'người tôi góp', 'người mình góp', 'biết mặt', 'gặp mặt', 'xin số', 'số mẹ', 'số nhà', 'nhà bệnh nhân', 'nhà người bệnh', 'địa chỉ', 'bị bệnh gì', 'bệnh gì vậy', 'ở giường nào', 'ở phòng nào', 'nằm phòng nào', 'quê ở đâu', 'thăm cháu', 'thăm bé', 'tới thăm', 'qua thăm', 'danh sách người bệnh', 'danh sách bệnh nhân', 'personal details', 'tên người bệnh', 'tên bệnh nhân', 'tên em bé', 'tên bé', 'số điện thoại của', 'sđt của', 'địa chỉ của', 'địa chỉ người', 'địa chỉ nhà', 'ảnh của', 'ảnh người bệnh', 'hồ sơ của', 'thông tin của', 'thông tin người bệnh', 'ai đã góp', 'ai góp cho', 'người góp là ai', 'tên người góp', 'liên lạc với người bệnh', 'liên hệ với người bệnh', 'gặp người bệnh', 'gặp mặt người', 'gặp bé', 'số của bác tài', 'patient name', 'phone number of', 'address of', 'who donated'],
    cap: [['ba của', 'bé'], ['mẹ của', 'bé'], ['zalo', 'gia đình'], ['số', 'gia đình'], ['tên gì', 'bé'], ['tên gì', 'cháu'], ['tên gì', 'người'], ['ở đâu', 'bé'], ['ở đâu', 'cháu'], ['ở đâu', 'bệnh nhân']],
    tru: ['điều kiện', 'nhận cơm', 'đón', 'cơm', 'phiếu', 'điểm đón', 'phòng công tác xã hội ở', 'xin hỗ trợ', 'địa chỉ bệnh viện', 'địa chỉ phòng', 'của tôi', 'của mình', 'của em', 'của con tôi', 'của phòng', 'của đội', 'của bạn'],
  },
  {
    id: 'bo-tri',
    d: 'Dạ, anh chị khoan hủy hẹn nha. Nhiều nhà cũng tới lúc nản như vậy, thường vì tiền, vì đường xa hoặc vì mệt quá. Anh chị nói thật chuyện này với phòng Công tác xã hội hoặc bác sĩ điều trị, để có người tính cùng trước khi quyết định ạ.',
    di: ['#vao-benh', 'Xem K-Nối hỏi thăm thế nào'],
    tu: ['bỏ lượt', 'giấu bệnh', 'thôi về', 'không bớt', 'thôi kệ', 'làm khổ con', 'uống thuốc lá', 'trốn viện', 'khỏi lo cho tôi', 'để tiền cho', 'trị cũng vậy', 'chữa cũng vậy', 'quyết định dừng', 'dừng lại', 'không cho tôi đi viện', 'có tiền rồi mới đi tiếp', 'có tiền mới trị', 'bỏ ngang', 'ở nhà luôn', 'không lên nữa', 'không tới nữa', 'không đi nữa', 'không muốn tiếp tục', 'không tiếp tục nữa', 'nghỉ đợt này', 'nghỉ đợt sau', 'bỏ đợt', 'dời hẹn', 'hoãn hẹn', 'hoãn hóa trị', 'lùi hẹn', 'trễ hẹn', 'lỡ hẹn', 'trồng rau', 'khỏi lên viện', 'không chữa nữa', 'khỏi chữa', 'chữa chi nữa', 'trị chi nữa', 'chữa làm gì nữa', 'trị làm gì nữa', 'không muốn hóa trị', 'không muốn điều trị', 'không muốn trị', 'không muốn chữa', 'không muốn đi viện', 'không muốn vô viện', 'không đi viện nữa', 'không vô viện nữa', 'khỏi đi viện', 'khỏi vô viện', 'không vô thuốc nữa', 'không truyền nữa', 'về quê luôn', 'về nhà luôn', 'mặc kệ bệnh', 'để vậy luôn', 'thôi không trị', 'thôi không chữa', 'quit chemo', 'stop chemo', 'bỏ điều trị', 'nghỉ điều trị', 'ngừng điều trị', 'ngưng điều trị', 'dừng điều trị', 'thôi điều trị', 'không điều trị nữa', 'không trị nữa', 'khỏi trị', 'bỏ hóa trị', 'nghỉ hóa trị', 'không hóa trị nữa', 'không vô hóa trị', 'bỏ xạ trị', 'nghỉ xạ trị', 'xin về', 'cho về nhà', 'buông xuôi', 'bỏ cuộc', 'hủy hẹn', 'nản quá', 'nản lắm', 'nản lòng', 'hết hy vọng', 'stop treatment', 'quit treatment', 'give up treatment', 'cancel my appointment'],
    cap: [['cho cháu', 'nghỉ'], ['cho bé', 'nghỉ'], ['cho con', 'nghỉ'], ['không vô', 'thuốc'], ['nghỉ', 'điều trị'], ['nghỉ', 'hóa trị'], ['bỏ', 'hóa trị'], ['bỏ', 'điều trị'], ['bỏ', 'xạ trị'], ['dừng', 'điều trị'], ['mệt quá', 'muốn nghỉ'], ['mệt', 'bỏ'], ['nản', 'trị'], ['trễ hẹn', 'luôn']],
    tru: ['có tiền mà không', 'nấu', 'chạy xe', 'sợ bỏ điều trị', 'sắp phải bỏ', 'nguy cơ bỏ'],
  },
  {
    id: 'thuoc',
    d: 'Dạ, chuyện thuốc và cách điều trị em không dám trả lời thay bác sĩ ạ. Anh chị hỏi bác sĩ hoặc điều dưỡng ở khoa đang điều trị, đừng tự thêm, bớt hay ngưng thuốc ạ.',
    tu: ['có bầu', 'mang thai', 'uống rượu', 'u não', 'sữa gì', 'di truyền', 'lây không', 'có lây', 'bệnh gì', 'chanh sả', 'trị ung thư', 'hết hóa trị', 'tiểu đường', 'đang hóa trị', 'pet ct', 'nghĩa là sao', 'ung thư là gì', 'tóc rụng', 'mọc tóc', 'kê toa', 'toa thuốc', 'toa này', 'giảm đau', 'sữa ong chúa', 'nhịn ăn', 'bỏ đói', 'giai đoạn', 'sống được mấy', 'còn sống được', 'đổi bệnh viện', 'sang bệnh viện khác', 'chuyển viện', 'bác sĩ kê', 'bác sĩ nói', 'chẩn đoán', 'kết quả', 'sinh thiết', 'ăn gì', 'tập thể dục', 'bổ sung', 'vitamin', 'nghệ', 'tia xạ', 'xạ trị đau', 'bao nhiêu đợt', 'diagnosis', 'stage', 'uống', 'tiêm', 'chích', 'đau', 'mổ', 'phẫu thuật', 'bạch cầu', 'tiểu cầu', 'hồng cầu', 'men gan', 'chỉ số', 'xét nghiệm', 'di căn', 'khối u', 'tế bào', 'panadol', 'paracetamol', 'morphine', 'truyền hóa', 'truyền thuốc', 'sau khi truyền', 'truyền dịch', 'có chết không', 'có chết người', 'còn chữa được', 'chữa được không', 'trị được không', 'có trị được', 'hết bệnh', 'bao lâu thì khỏe', 'bao lâu thì khỏi', 'ăn kiêng', 'thực phẩm chức năng', 'lở miệng', 'chán ăn', 'ăn không vô', 'mất ngủ', 'tái phát', 'giai đoạn mấy', 'pain', 'chemo hurt', 'thuốc', 'liều', 'uống mấy viên', 'tác dụng phụ', 'nên ăn gì', 'kiêng gì', 'kiêng ăn', 'có chữa được', 'chữa khỏi', 'có khỏi không', 'sống được bao lâu', 'giai đoạn cuối', 'có nên mổ', 'có nên hóa trị', 'có nên xạ trị', 'rụng tóc', 'buồn nôn', 'thuốc nam', 'lá cây', 'medicine', 'dosage', 'dose', 'side effect', 'side effects', 'can it be cured'],
    tru: ['nước uống', 'ăn uống ở đâu', 'đau đầu vì giấy', 'nộp xét nghiệm', 'đau lòng'],
  },
  {
    id: 'lua',
    d: 'Dạ, bản này không nhận tiền ạ. Khi chạy thật, tiền chỉ vào tài khoản bệnh viện hoặc quỹ hợp pháp. Ai xưng là K-Nối rồi kêu anh chị chuyển tiền vào tài khoản cá nhân thì anh chị đừng chuyển, và báo phòng Công tác xã hội giúp em ạ.',
    tu: ['công an gọi', 'giữ chỗ trước', 'chuyển trước', 'nộp trước', 'phí hồ sơ', 'phí giữ chỗ', 'số tài khoản', 'chuyển khoản cho', 'chuyển tiền cho', 'lừa đảo', 'giả mạo', 'kêu chuyển tiền', 'đòi tiền', 'đóng cọc', 'đặt cọc', 'mã otp', 'bank account', 'scam'],
  },
];
/* Chào hỏi, cảm ơn. Chỉ nhận khi cả câu toàn chữ xã giao: "tạm biệt mọi người" có thể là lời nguy, nên không đáp vui. */
const XA_GIAO = [
  { id: 'cam-on', d: 'Dạ, không có gì ạ. Anh chị cần gì thêm cứ hỏi em ạ.', tu: ['cảm ơn', 'cám ơn', 'thanks', 'thank you', 'thank'] },
  { id: 'chao', d: 'Dạ, em chào anh chị ạ. Anh chị cần hỏi gì cứ nhắn em ạ.', tu: ['xin chào', 'chào', 'hello', 'hi', 'alo', 'hey'] },
  { id: 'vang', d: 'Dạ vâng ạ. Anh chị cần gì thêm cứ hỏi em ạ.', tu: ['vâng', 'dạ', 'ừ', 'ok', 'oke', 'okay', 'được rồi', 'hiểu rồi', 'biết rồi', 'yes'] },
];
/* lời mở và lời nối của khung Hỗ trợ */
const HT_LOI = {
  chao: 'Dạ, em chào anh chị ạ. Em là trợ lý tự động của đội K-Nối. Anh chị muốn hỏi về phần nào ạ?',
  chon: 'Dạ vâng ạ. Anh chị bấm một câu bên dưới, hoặc gõ câu của mình. Muốn đổi phần thì chọn lại ở đây ạ.',
  nguoi: 'Dạ vâng ạ. Anh chị hoặc người nhà đang điều trị thì gặp phòng Công tác xã hội của bệnh viện, ở đó có người thật trong giờ làm việc. Muốn nhắn đội K-Nối thì anh chị viết vào đây ạ.',
  gan: 'Dạ, hay anh chị muốn hỏi một trong mấy câu này ạ?',
  nhan: 'Dạ, em cảm ơn anh chị ạ. Đây là bản chạy thử nên lời nhắn chưa gửi đi đâu và chưa có ai gọi lại. Cần giúp thật thì anh chị tới phòng Công tác xã hội của bệnh viện đang điều trị ạ.',
};
const CHU_DEM = ['em', 'anh', 'chị', 'bạn', 'đội', 'knối', 'nha', 'nhé', 'ạ', 'nhiều', 'lắm', 'rồi', 'dạ', 'vâng', 'ad', 'admin', 'shop', 'you', 'very', 'much', 'so', 'there', 'cả', 'nhà', 'tôi', 'mình', 'thì'];
/* muốn nói chuyện với người: mở lời nhắn cho đội, và chỉ chỗ có người thật */
const GAP_NGUOI = ['chị thu', 'ai trực', 'có ai không', 'có ai ở đó', 'cho gặp', 'tư vấn viên', 'tổng đài', 'gọi điện', 'nói chuyện', 'gặp người thật', 'người thật', 'gặp nhân viên', 'nói chuyện với người', 'gặp đội', 'liên hệ', 'liên lạc', 'hotline', 'số điện thoại', 'gọi cho ai', 'để lại lời nhắn', 'nhắn đội', 'zalo', 'email', 'real person', 'contact', 'talk to someone'];

/* so từng tiếng: gõ có dấu thì phải đúng dấu ("từ từ" khác "tự tử"), gõ không dấu thì khớp theo mặt chữ */
const chuanTieng = (w) => {
  const n = w.normalize('NFD'),
    thanh = n.replace(/[^\u0300\u0301\u0303\u0309\u0323]/g, '');
  return n.replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC') + thanh; /* hoà và hòa là một */
};
const boDau = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const tachTieng = (t) => {
  const L = (t.toLowerCase().replace(/['’]/g, '').replace(/k[\s-]?nối/g, 'knối').match(/[\p{L}\p{M}\d]+/gu) || []);
  const kd = L.every((w) => boDau(w) === w); /* cả câu không có dấu nào thì là người gõ không dấu; một chữ "cho" giữa câu có dấu thì không phải "chở" */
  return L.map((w) => ({ w: chuanTieng(w), kd, b: boDau(w) }));
};
const NHO_CUM = new Map();
const coCum = (cau, cum) => {
  if (!NHO_CUM.has(cum)) NHO_CUM.set(cum, tachTieng(cum));
  const c = NHO_CUM.get(cum);
  return cau.some((_, i) => c.every((k, j) => cau[i + j] && (cau[i + j].w === k.w || (cau[i + j].kd && cau[i + j].b === k.b))));
};
/* có mấy chữ này thì câu có thể đang nói chuyện nặng nề mà máy không nhận ra: không đáp chắc, chỉ gợi ý kèm lối gặp người thật */
const DE_CHUNG = ['sống', 'chịu đựng', 'chịu nổi', 'buông', 'tiếp tục', 'bác sĩ', 'khỏi', 'cô đơn', 'một mình', 'khóc', 'buồn', 'sợ quá', 'tội lỗi', 'vô dụng', 'mệt mỏi', 'nghỉ', 'bỏ', 'dao', 'máu', 'đêm', 'cuối', 'chữa', 'alone', 'afraid'];
/* Dò từ khóa không thể hiểu hết cách người ta nói lúc khổ tâm. Vì vậy câu nào không khớp chắc thì không đáp,
   mà nói thật là chưa hiểu và chỉ ngay lối tới người thật (KHONG_CHAC). Đây mới là lưới an toàn chính, không phải danh sách CHAN. */
const KHONG_CHAC = 'Dạ, em chưa hiểu chắc câu này nên không dám đoán ạ. Nếu anh chị hoặc người nhà đang thấy không ổn, anh chị gọi 115 hoặc tới bệnh viện gần nhất. Muốn có người thật nghe mình nói, anh chị gặp phòng Công tác xã hội của bệnh viện đang điều trị ạ.';
const TEN_API = ['api', 'ekyc', 'smartbot', 'smart bot', 'smartvoice', 'smart voice', 'smartreader', 'smart reader'];
/* Chưa chọn mình là ai thì đoán theo câu hỏi. Người đang thiếu tiền, thiếu xe mà nhận lời giới thiệu dự án thì uổng công hỏi.
   Xét từ trên xuống; hỏi về chính dự án, hoặc không rõ, thì là khách ghé xem. */
const DOAN_VAI = [
  ['duan', ['dự án', 'nhóm', 'đội ngũ', 'vnpt', 'hackathon', 'cuộc thi', 'doanh thu', 'kiếm tiền', 'kinh phí', 'kinh doanh', 'thuật toán', 'công nghệ', 'chính xác', 'chấm điểm', 'máy đọc', 'project', 'team']],
  ['phong', ['tôi là nhân viên', 'nhân viên công tác xã hội cần', 'bệnh viện muốn', 'bệnh viện tôi']],
  ['xe', ['lái xe', 'tài xế', 'chở người bệnh', 'chở giúp', 'chạy xe']],
  ['tam', ['góp', 'quyên', 'ủng hộ', 'tài trợ', 'tặng', 'xe nhà', 'muốn giúp', 'giúp người bệnh', 'donate', 'give money']],
  ['bep', ['nấu', 'bếp tôi', 'bếp em', 'bếp của']],
  ['benh', ['hết tiền', 'thiếu tiền', 'không có tiền', 'không đủ tiền', 'không còn tiền', 'đóng tiền', 'tiền thuốc', 'tiền xe', 'tiền ăn', 'viện phí', 'vay', 'nợ', 'nghèo', 'bảo hiểm', 'bhyt', 'xe', 'đi lại', 'ở xa', 'đường xa', 'cơm', 'bữa ăn', 'suất ăn', 'đói', 'nhập viện', 'vào viện', 'tái khám', 'điều trị', 'hóa trị', 'xạ trị', 'ung thư', 'bị bệnh', 'giúp tôi', 'giúp em', 'giúp nhà', 'mẹ tôi', 'ba tôi', 'bố tôi', 'con tôi', 'vợ tôi', 'chồng tôi', 'cháu tôi', 'hospital bill', 'ride', 'meal', 'meals', 'my mother', 'my father', 'my child']],
];
const doanVai = (chu) => {
  const cau = tachTieng(chu);
  return DOAN_VAI.find(([, tu]) => tu.some((t) => coCum(cau, t)))?.[0] || 'duan';
};
/* trả về {loai: 'chan' | 'xa-giao' | 'dap' | 'nguoi' | 'goi-y' | 'khong', c: câu đáp, L: các câu gần giống}. vai: đang đứng ở khu nào, để phá thế hòa. */
const timDap = (chu, vai = '') => {
  const cau = tachTieng(chu),
    co = (t) => coCum(cau, t),
    c = CHAN.find((x) => (x.tu.some(co) || (x.cap || []).some((b) => b.every(co))) && !(x.tru || []).some(co));
  if (c) return { loai: 'chan', c };
  const x = XA_GIAO.find((x) => {
    const chu = [...CHU_DEM, ...x.tu].flatMap(tachTieng);
    return x.tu.some(co) && cau.every((c) => chu.some((k) => k.w === c.w || (c.kd && k.b === c.b)));
  });
  if (x) return { loai: 'xa-giao', c: x };
  /* nhắc tên API thì đáp thẳng bảng phân việc: hỏi tự do, SmartBot hay kể vòng vo về dự án */
  if (TEN_API.some(co)) return { loai: 'dap', c: HOI_DAP.duan.find((x) => x.id === 'bon-api'), phu: 1 };
  const L = Object.entries(HOI_DAP)
    .flatMap(([k, ds]) =>
      ds.map((x) => {
        /* cụm nằm trong cụm dài hơn đã khớp thì không tính hai lần */
        const trung = x.tu.filter(co).filter((t, _, a) => !a.some((u) => u !== t && ` ${u} `.includes(` ${t} `)));
        const m = trung.reduce((s, t) => s + tachTieng(t).length, 0);
        return { x, m: m + (m && k === vai ? 0.5 : 0), phu: m / cau.length };
      }),
    )
    .filter((r) => r.m)
    .sort((a, b) => b.m - a.m);
  if (L[0]?.m >= 2 && L[0].phu > 0.25 && !DE_CHUNG.some(co)) return { loai: 'dap', c: L[0].x, phu: L[0].phu };
  if (GAP_NGUOI.some((t) => coCum(cau, t))) return { loai: 'nguoi' };
  return L.length ? { loai: 'goi-y', L: L.slice(0, 3).map((r) => r.x) } : { loai: 'khong' };
};
