/* Chạy trong luồng âm thanh của trình duyệt: chuyển từng mẩu tiếng từ micro cho js/thu-am.js. */
registerProcessor(
  'thu-am',
  class extends AudioWorkletProcessor {
    constructor() {
      super();
      this.L = [];
      this.n = 0;
    }
    process([vao]) {
      if (vao[0]) {
        this.L.push(vao[0].slice());
        this.n += vao[0].length;
        if (this.n >= 2048) {
          this.port.postMessage(this.L.splice(0));
          this.n = 0;
        }
      }
      return true;
    }
  },
);
