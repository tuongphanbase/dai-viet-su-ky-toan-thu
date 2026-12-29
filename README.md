# Đại Việt sử ký toàn thư

Trang web: https://tuongphanbase.github.io/dai-viet-su-ky-toan-thu/

Trang đọc bộ quốc sử theo từng giọng. Người chép việc ở giữa, lời bàn của Lê Văn Hưu (1272) ở bên trái, lời bàn của Ngô Sĩ Liên (1479) ở bên phải. Trên màn hình hẹp, ba giọng nối nhau và khác màu.

Hiện có trọn Bản kỷ quyển 1, 2 và 3, từ năm 968 đến 1138, không lược: 959 đoạn, trong đó 17 lời bàn của Lê Văn Hưu và 46 lời bàn của Ngô Sĩ Liên. Đó là 3 trong 24 quyển của cả bộ.

## Dùng thế nào

- Thước năm: cột cao là năm sách chép nhiều, chấm xanh và chấm tía là năm có lời bàn. Bấm hoặc kéo để tới năm ấy, phím mũi tên cũng được.
- Ba nút giọng: bật, tắt từng giọng.
- Tìm và lọc: tìm có dấu, không dấu hoặc chữ Hán, và lọc theo chín chủ đề.
- Chữ 漢 cuối mỗi đoạn: mở nguyên văn và ảnh trang sách in năm 1885.

## Điều cần biết khi đọc

- Lời Việt do Claude dịch thẳng từ chữ Hán, **chưa có người biết chữ Hán nào soát lại**.
- Rồng vàng, thần nhân, lời sấm là chuyện sách chép. Trang ghi "theo lời sách" ở những đoạn ấy.
- Bản dịch của Viện Sử học có thể còn bản quyền nên không dùng ở đây. Đừng chép bản đó vào repo này.

Nguồn và giấy phép nằm trong [NGUON.md](NGUON.md).

## Tệp

- `index.html`, `doc.js`: giao diện và phần chạy của trang.
- `su.js`: toàn bộ chữ của sách, dựng ra từ `nguon/dich/`. Đừng sửa tay.
- `chu.woff2`, `chu-dau.woff2`: phông chữ Hán, chỉ gồm các chữ có trên trang.
- `nguon/dich/`: bản dịch và chữ Hán, chín tệp văn bản, số đầu tên tệp là số quyển. Dấu đầu dòng: `##` đời vua, `#` năm, `T>` tóm tắt đời, `C>` chép việc, `H>` Lê Văn Hưu, `L>` Ngô Sĩ Liên, `=` lời dịch, `*` chú của người dịch, `@` chủ đề, `?` chữ còn ngờ.
- `nguon/sua-chu.tsv`: từng chỗ đã sửa so với Wikisource.
- `giay-phep/`: giấy phép của phông chữ Hán.

Đây là trang tĩnh. Trang chỉ gọi mạng để tải phông Literata và Commissioner từ Google Fonts. Năm đang đọc được lưu trong trình duyệt của bạn.

## Sửa lời dịch

1. Sửa trong `nguon/dich/`.
2. Chạy `python3 -I nguon/dung.py` (Python 3, không cần cài thêm gì).
3. Nếu thêm chữ Hán mới, tạo lại `chu.woff2` cho đủ chữ. Chữ nào thiếu sẽ hiện bằng phông của máy.
