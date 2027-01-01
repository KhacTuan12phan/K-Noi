/* Tri thức của mạng ngữ nghĩa. Sinh từ server/knoi/data/ontology.json, đừng sửa tay. */

const TT = {
  "note": "Quỹ, bếp và xe là dữ liệu mẫu. Điều khoản BHYT là tóm tắt của nhóm, chưa được cán bộ BHYT rà soát.",
  "node_types": {
    "case": "Người bệnh",
    "paper": "Giấy tờ",
    "group": "Nhóm đối tượng",
    "clause": "Điều khoản BHYT",
    "cost": "Khoản phải trả",
    "diagnosis": "Chẩn đoán",
    "source": "Nguồn tiền",
    "diet": "Chế độ ăn",
    "kitchen": "Bếp 0đ",
    "route": "Tuyến đường",
    "day": "Ngày hẹn",
    "vehicle": "Chuyến xe",
    "signal": "Tín hiệu từ lời nói",
    "support": "Việc cần lo",
    "service": "Dịch vụ VNPT"
  },
  "relations": {
    "has_paper": [
      "nộp",
      "case",
      "paper"
    ],
    "proves": [
      "chứng nhận",
      "paper",
      "group"
    ],
    "in_group": [
      "thuộc nhóm",
      "case",
      "group"
    ],
    "entitled": [
      "được hưởng mức",
      "group",
      "clause"
    ],
    "replaces": [
      "thay thế",
      "clause",
      "clause"
    ],
    "reduces": [
      "giảm",
      "clause",
      "cost"
    ],
    "owes": [
      "phải trả",
      "case",
      "cost"
    ],
    "pays": [
      "chi cho",
      "source",
      "cost"
    ],
    "accepts": [
      "chỉ nhận",
      "source",
      [
        "group",
        "diagnosis"
      ]
    ],
    "diagnosed": [
      "mắc",
      "case",
      "diagnosis"
    ],
    "needs_diet": [
      "cần món",
      "case",
      "diet"
    ],
    "cooks": [
      "nấu được",
      "kitchen",
      "diet"
    ],
    "on_route": [
      "đi tuyến",
      "case",
      "route"
    ],
    "serves": [
      "chạy tuyến",
      "vehicle",
      "route"
    ],
    "visits": [
      "hẹn",
      "case",
      "day"
    ],
    "runs_for": [
      "chạy cho lịch",
      "vehicle",
      "day"
    ],
    "says": [
      "nói ra",
      "case",
      "signal"
    ],
    "calls_for": [
      "cần",
      "signal",
      "support"
    ],
    "reads": [
      "đọc",
      "service",
      [
        "paper",
        "cost"
      ]
    ],
    "hears": [
      "nghe ra",
      "service",
      "signal"
    ],
    "verifies": [
      "kiểm người đứng tên",
      "service",
      [
        "vehicle",
        "kitchen",
        "source"
      ]
    ],
    "covers": [
      "trực trong lúc chờ",
      "service",
      "support"
    ]
  },
  "groups": {
    "ho-ngheo": "Hộ nghèo",
    "can-ngheo": "Hộ cận nghèo",
    "huu-tri": "Người hưởng lương hưu",
    "tu-75": "Từ 75 tuổi, hưởng trợ cấp hưu trí xã hội",
    "tre-em": "Dưới 16 tuổi",
    "muc-chung": "Các nhóm còn lại"
  },
  "papers": {
    "Giấy xác nhận hộ nghèo": "ho-ngheo",
    "Giấy xác nhận hộ cận nghèo": "can-ngheo",
    "Quyết định nghỉ hưu": "huu-tri",
    "Quyết định trợ cấp hưu trí xã hội": "tu-75"
  },
  "clauses": [
    {
      "id": "ngheo-100",
      "label": "BHYT trả 100% theo Luật Bảo hiểm y tế",
      "rate": 100,
      "group": "ho-ngheo",
      "from": "2015-01-01",
      "to": null,
      "basis": "Điều 22 khoản 1 Luật Bảo hiểm y tế",
      "url": "https://www.momo.vn/blog/che-do-bao-hiem-y-te-moi-nhat-5445",
      "policy": "bhyt-100"
    },
    {
      "id": "can-ngheo-95",
      "label": "BHYT trả 95% theo Luật Bảo hiểm y tế",
      "rate": 95,
      "group": "can-ngheo",
      "from": "2015-01-01",
      "to": "2025-12-31",
      "basis": "Điều 22 khoản 1 Luật Bảo hiểm y tế",
      "url": "https://www.momo.vn/blog/che-do-bao-hiem-y-te-moi-nhat-5445",
      "policy": "bhyt-can-ngheo-cu"
    },
    {
      "id": "can-ngheo-100",
      "label": "BHYT trả 100% theo Nghị quyết 261/2025/QH15",
      "rate": 100,
      "group": "can-ngheo",
      "from": "2026-01-01",
      "to": null,
      "replaces": "can-ngheo-95",
      "basis": "Nghị quyết 261/2025/QH15",
      "url": "https://baohiemxahoi.gov.vn/content/tintuc/Lists/News/Attachments/25977/CV%20Bo%20Y%20te.pdf",
      "policy": "bhyt-can-ngheo"
    },
    {
      "id": "huu-tri-95",
      "label": "BHYT trả 95% theo Luật Bảo hiểm y tế",
      "rate": 95,
      "group": "huu-tri",
      "from": "2015-01-01",
      "to": null,
      "basis": "Điều 22 khoản 1 Luật Bảo hiểm y tế",
      "url": "https://www.momo.vn/blog/che-do-bao-hiem-y-te-moi-nhat-5445",
      "policy": "bhyt-95"
    },
    {
      "id": "tu-75-80",
      "label": "BHYT trả 80% theo Luật Bảo hiểm y tế",
      "rate": 80,
      "group": "tu-75",
      "from": "2015-01-01",
      "to": "2025-12-31",
      "basis": "Điều 22 khoản 1 Luật Bảo hiểm y tế",
      "url": "https://baohiemxahoi.gov.vn/content/tintuc/Lists/News/Attachments/25977/CV%20Bo%20Y%20te.pdf",
      "policy": "bhyt-80"
    },
    {
      "id": "tu-75-100",
      "label": "BHYT trả 100% theo Nghị quyết 261/2025/QH15",
      "rate": 100,
      "group": "tu-75",
      "from": "2026-01-01",
      "to": null,
      "replaces": "tu-75-80",
      "basis": "Nghị quyết 261/2025/QH15",
      "url": "https://baohiemxahoi.gov.vn/content/tintuc/Lists/News/Attachments/25977/CV%20Bo%20Y%20te.pdf",
      "policy": "bhyt-can-ngheo"
    },
    {
      "id": "chung-80",
      "label": "BHYT trả 80% theo Luật Bảo hiểm y tế",
      "rate": 80,
      "group": "muc-chung",
      "from": "2015-01-01",
      "to": null,
      "basis": "Điều 22 khoản 1 Luật Bảo hiểm y tế",
      "url": "https://www.momo.vn/blog/che-do-bao-hiem-y-te-moi-nhat-5445",
      "policy": "bhyt-80"
    }
  ],
  "costs": {
    "copay": "Phần cùng chi trả BHYT",
    "selfpay": "Phần tự trả ngoài danh mục"
  },
  "sources": [
    {
      "id": "quy-bv",
      "label": "Quỹ bệnh viện",
      "pays": [
        "copay",
        "selfpay"
      ],
      "accepts": []
    },
    {
      "id": "quy-nu",
      "label": "Quỹ nữ ung thư (mẫu)",
      "pays": [
        "selfpay"
      ],
      "accepts": [
        "dx:ung thư vú",
        "dx:ung thư cổ tử cung"
      ]
    },
    {
      "id": "quy-nhi",
      "label": "Quỹ bệnh nhi (mẫu)",
      "pays": [
        "copay",
        "selfpay"
      ],
      "accepts": [
        "group:tre-em"
      ]
    },
    {
      "id": "nha-hao-tam",
      "label": "Nhà hảo tâm",
      "pays": [
        "copay",
        "selfpay"
      ],
      "accepts": [],
      "needs_consent": true
    }
  ],
  "supports": {
    "money": "Viện phí",
    "ride": "Chuyến xe",
    "counselling": "Người trò chuyện",
    "call": "Nhân viên gọi lại sớm"
  },
  "signals": {
    "tien": [
      "Thiếu tiền điều trị",
      [
        "money"
      ]
    ],
    "di_lai": [
      "Khó đi lại",
      [
        "ride"
      ]
    ],
    "tinh_than": [
      "Đang nặng lòng",
      [
        "counselling"
      ]
    ],
    "dung": [
      "Có ý dừng điều trị",
      [
        "call",
        "counselling"
      ]
    ]
  },
  "routes": {
    "QL14": "Quốc lộ 14 từ Bù Đăng",
    "QL22": "Quốc lộ 22 từ Tây Ninh",
    "QL51": "Quốc lộ 51 từ Vũng Tàu"
  },
  "services": {
    "smartvoice": {
      "label": "VNPT SmartVoice",
      "links": {
        "hears": [
          "signal:tien",
          "signal:di_lai",
          "signal:tinh_than",
          "signal:dung"
        ]
      }
    },
    "smartbot": {
      "label": "VNPT SmartBot",
      "links": {
        "covers": [
          "support:counselling",
          "support:call"
        ]
      }
    },
    "smartreader": {
      "label": "VNPT SmartReader",
      "links": {
        "reads": [
          "paper:Giấy xác nhận hộ nghèo",
          "paper:Giấy xác nhận hộ cận nghèo",
          "cost:copay",
          "cost:selfpay"
        ]
      }
    },
    "ekyc": {
      "label": "VNPT eKYC",
      "links": {
        "verifies": [
          "source:nha-hao-tam"
        ]
      },
      "every": [
        "vehicle",
        "kitchen"
      ]
    }
  }
};
