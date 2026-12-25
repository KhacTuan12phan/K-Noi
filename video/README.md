# Mã dựng video demo

| Tệp | Việc |
|---|---|
| `narr.py` | Lời thuyết minh và phụ đề từng câu |
| `tts.py` | Đọc lời thuyết minh thành giọng nói, rồi nghe lại để kiểm tra |
| `tl.py` | Xếp các câu lên trục thời gian, xuất `tl.json`, `voice.wav`, `phude.srt` |
| `film.py` | Quay từng cảnh bằng Chrome, xuất `seg/0.mp4` đến `seg/8.mp4` |
| `site/stage.html` | Sân khấu quay: thẻ chữ, con trỏ, phóng to, phụ đề |
| `site/proto.html` | Bản prototype tại thời điểm quay |

## Chưa kèm trong repo

- Mô hình giọng đọc `vi_VN-vais1000-medium` của Piper, đặt ở `m/tts/`
- Mô hình nhận dạng tiếng Việt của sherpa-onnx, đặt ở `m/asr/`
- Các tệp phông `.woff2`: chạy `npm install`, rồi chép từ `node_modules/@fontsource/*/files/` vào `site/`

## Các bước

Cần Python, Google Chrome, ffmpeg và các gói `piper-tts`, `sherpa-onnx`, `soundfile`, `numpy`, `playwright`, `pillow`.

```bash
python3 tts.py
python3 tl.py
(cd site && python3 -m http.server 8123) &
python3 film.py 0 1 2 3 4 5 6 7 8
for i in 0 1 2 3 4 5 6 7 8; do echo "file 'seg/$i.mp4'"; done > list.txt
ffmpeg -f concat -safe 0 -i list.txt -i voice.wav -map 0:v -map 1:a -c:v copy -c:a aac video.mp4
```

Giọng đọc dùng dữ liệu VAIS-1000, giấy phép CC BY 4.0. Khi đăng lại video cần giữ dòng ghi nguồn này.
