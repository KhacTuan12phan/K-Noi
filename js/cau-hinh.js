/* Bật đăng nhập thật. Các mã ở đây công khai được, không phải mật khẩu.
   Không ghi client secret, khóa máy chủ (service account) hay mật khẩu nào vào file này.
   Chưa điền thì cách đăng nhập đó là mô phỏng, có ghi rõ trên màn hình. */
const CAU_HINH = {
  /* Google: mã ứng dụng dạng 1234567890-abc.apps.googleusercontent.com. Hướng dẫn ở README, mục "Bật đăng nhập Google". */
  google: '1071156986228-2bfp9m6b770bv5gm699mbfm9heoduqej.apps.googleusercontent.com',
  /* SMS: cấu hình web của Firebase. Hướng dẫn ở README, mục "Bật mã SMS thật".
     Ví dụ: { apiKey: '...', authDomain: 'ten-du-an.firebaseapp.com', projectId: 'ten-du-an', appId: '...' } */
  firebase: null,
  phienBan: '13.5.1',
  bat: { sdt: true, facebook: false } /* cách nào đã mở trong Firebase thì để true */,
  vai: ['tam', 'bep', 'xe'] /* người bệnh và nhân viên không đăng nhập qua Google */,
};
