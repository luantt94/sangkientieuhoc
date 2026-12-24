// Dữ liệu giao diện: biểu tượng chủ đề, linh vật, lời khen

export const TOPIC_ICONS = {
  'doc-viet-so': '📖',
  'hang-lop': '🏷️',
  'cau-tao-so': '🧩',
  'lien-truoc-sau': '↔️',
  'chan-le': '🎲',
  'so-sanh': '⚖️',
  'lon-nhat': '🏔️',
  'lam-tron': '🎯',
  'bieu-thuc-chu': '🔤',
  'cong-tru': '➕',
  nhan: '✖️',
  chia: '➗',
  'tinh-chat': '⚡',
  'tong-hieu': '👫',
  'trung-binh-cong': '📏',
  'rut-ve-don-vi': '📦',
  'yen-ta-tan': '🏋️',
  'dien-tich-don-vi': '🟩',
  'giay-the-ki': '⏱️',
  goc: '📐',
  'hinh-hoc-nhan-biet': '🔷',
  'chu-vi-dien-tich': '🖼️',
  'day-so-lieu': '📊',
  'khai-niem-ps': '🍕',
  'ps-phep-chia': '🍰',
  'rut-gon': '✂️',
  'quy-dong': '🤝',
  'so-sanh-ps': '🔍',
  'cong-ps': '🍩',
  'tru-ps': '🍪',
  'nhan-ps': '🌟',
  'chia-ps': '🧁',
  'ps-cua-so': '🍬',
}

export const AVATARS = ['🐱', '🐶', '🐼', '🦊', '🐰', '🐸', '🐯', '🦁', '🐵', '🐨', '🐧', '🦄']

export const MASCOT = '🦉'

const pick = (a) => a[Math.floor(Math.random() * a.length)]

export const say = {
  start: (name) => pick([`Cố lên ${name}! Cú Mèo tin em làm được!`, `Bắt đầu nào ${name}! Đọc kĩ đề nhé.`, `Sẵn sàng chưa ${name}? Mình cùng luyện nhé!`]),
  correct: () => pick(['Chính xác! Giỏi quá! 🎉', 'Tuyệt vời! 🌟', 'Đúng rồi! Em thật thông minh!', 'Hoan hô! 👏', 'Xuất sắc! Tiếp tục nhé!']),
  streak: (n) => `Đúng ${n} câu liên tiếp! Siêu quá! 🔥`,
  wrong: () => pick(['Chưa đúng rồi, xem lời giải nhé!', 'Không sao, sai thì mình học thêm!', 'Mình cùng xem lời giải nhé!', 'Cố lên! Câu sau em sẽ làm được!']),
}
