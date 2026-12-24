// Chọn mô hình 3D cho từng bài dựa vào hình minh hoạ của bài (không phụ thuộc three.js)
import { fmt } from '../lib/utils.js'

const F = (n, d) => `[[${n}/${d}]]`
const ABACUS_SPEECH = 'Mỗi cột là một hàng. Số hạt trên mỗi cột chính là chữ số của hàng đó.'

// Trả về { type, ...dữ liệu, title, speech }
export function modelSpec(fig) {
  switch (fig.kind) {
    case 'placeValue':
      return { type: 'abacus', rows: [fig.number], title: `Bàn tính 3D: số ${fmt(fig.number)}`, speech: ABACUS_SPEECH }
    case 'compare':
      return { type: 'abacus', rows: [fig.a, fig.b], title: `So sánh ${fmt(fig.a)} và ${fmt(fig.b)} trên bàn tính 3D`, speech: 'Mỗi hàng hạt là một số. Em so sánh từng cột, từ trái sang phải nhé.' }
    case 'numberLine': {
      const n = fig.start + Math.floor(fig.count / 2)
      return { type: 'abacus', rows: [n - 1, n, n + 1], title: `Ba số liên tiếp: ${fmt(n - 1)}, ${fmt(n)}, ${fmt(n + 1)}`, speech: 'Ba số liên tiếp hơn kém nhau một đơn vị: chỉ khác nhau ở cột hàng đơn vị.' }
    }
    case 'round':
      return { type: 'abacus', rows: [fig.value], title: `Bàn tính 3D: số ${fmt(fig.value)}`, speech: 'Em hãy nhìn số hạt ở cột ngay bên phải hàng cần làm tròn.' }
    case 'column':
      if (fig.op === '×') return { type: 'abacus', rows: [fig.result], title: `Kết quả ${fmt(fig.a)} × ${fmt(fig.b)} = ${fmt(fig.result)}`, speech: ABACUS_SPEECH }
      return { type: 'abacus', rows: [fig.a, fig.b, fig.result], title: `${fmt(fig.a)} ${fig.op} ${fmt(fig.b)} = ${fmt(fig.result)}`, speech: 'Ba hàng hạt là hai số và kết quả. Các cột thẳng hàng giống như khi đặt tính.' }
    case 'longDiv': {
      const q = Math.floor(fig.dividend / fig.divisor)
      if (fig.divisor <= 8 && q <= 12) return { type: 'groups', groups: fig.divisor, per: q, active: fig.divisor, title: `Chia ${fig.dividend} thành ${fig.divisor} phần bằng nhau`, speech: `Mỗi phần được ${q}.` }
      return { type: 'abacus', rows: [fig.dividend, q], title: `${fmt(fig.dividend)} : ${fig.divisor} = ${fmt(q)}${fig.dividend % fig.divisor ? ` (dư ${fig.dividend % fig.divisor})` : ''}`, speech: 'Hàng trên là số bị chia, hàng dưới là thương.' }
    }
    case 'dotPairs':
      return { type: 'pairs', n: fig.n, title: `Ghép đôi ${fig.n} viên bi`, speech: fig.n % 2 ? 'Còn thừa một viên, nên đó là số lẻ.' : 'Vừa đủ đôi, nên đó là số chẵn.' }
    case 'sortCards': {
      const s = [...fig.nums].sort((a, b) => a - b)
      return { type: 'bars', data: s.map((v) => [fmt(v), v]), title: 'Các cột xếp từ bé đến lớn', speech: 'Cột càng cao thì số càng lớn.' }
    }
    case 'bars':
      return { type: 'bars', data: fig.data, avg: fig.avg, title: fig.avg ? 'Biểu đồ cột 3D và mức trung bình' : 'Biểu đồ cột 3D', speech: fig.avg ? `Mặt phẳng trong suốt là mức trung bình cộng: ${fig.avg}.` : 'Cột càng cao thì số liệu càng lớn.' }
    case 'tape':
      return { type: 'bars', data: [['Số lớn', fig.big], ['Số bé', fig.small]], title: `Số lớn ${fmt(fig.big)}, số bé ${fmt(fig.small)}`, speech: 'Hai cột cao hơn kém nhau đúng bằng hiệu.' }
    case 'table':
      return { type: 'bars', data: fig.rows.map((r) => [`a = ${r[0]}`, r[2]]), title: 'Giá trị biểu thức khi a thay đổi', speech: 'Mỗi cột là một giá trị của biểu thức.' }
    case 'dotGrid':
      return { type: 'grid', rows: fig.rows, cols: fig.cols, title: `${fig.rows} × ${fig.cols} = ${fig.cols} × ${fig.rows}`, speech: 'Xoay khối bi đi, số viên bi vẫn không đổi.' }
    case 'groups':
      return { type: 'groups', groups: fig.groups, per: fig.per, active: fig.active, title: fig.active === fig.groups ? `${fig.groups} nhóm, mỗi nhóm ${fig.per}` : `Lấy ${fig.active} trong ${fig.groups} phần bằng nhau`, speech: 'Các đĩa màu vàng là phần được chọn.' }
    case 'ladder':
      return { type: 'stairs', units: fig.units, title: 'Bậc thang đơn vị đo', speech: 'Mỗi bậc xuống, đơn vị nhỏ đi mười lần.' }
    case 'grid10':
      return { type: 'tiles', w: 10, h: 10, title: '100 ô vuông nhỏ ghép thành 1 ô vuông lớn', speech: 'Một trăm ô vuông nhỏ ghép lại thành một ô vuông lớn.' }
    case 'rectGrid':
      if (fig.w * fig.h <= 300) return { type: 'tiles', w: fig.w, h: fig.h, title: `${fig.w} × ${fig.h} = ${fig.w * fig.h} ô vuông`, speech: `Mỗi hàng có ${fig.w} ô, có ${fig.h} hàng.` }
      return { type: 'cubes', title: 'Mô hình 3D', speech: 'Diện tích là số ô vuông phủ kín hình.' }
    case 'clock':
      return { type: 'clock', title: 'Đồng hồ 3D', speech: 'Kim giây chạy một vòng là sáu mươi giây, bằng một phút.' }
    case 'angle':
      return { type: 'angle', deg: fig.deg, title: `Góc ${fig.deg}°`, speech: 'Cánh tay quay càng xa thì góc càng lớn.' }
    case 'shape':
      return {
        type: 'shape',
        shapeKind: fig.shapeKind,
        title: { perp: 'Hai đường thẳng vuông góc', parallel: 'Hai đường thẳng song song', parallelogram: 'Hình bình hành 3D', rhombus: 'Hình thoi 3D' }[fig.shapeKind] || 'Mô hình 3D',
        speech: 'Em hãy quan sát mô hình xoay từ nhiều phía.',
      }
    case 'fracShow':
      return { type: 'pies', items: [{ n: fig.n, d: fig.d }], title: `Bánh 3D: phân số ${F(fig.n, fig.d)}`, speech: `Chiếc bánh chia thành ${fig.d} phần bằng nhau, lấy ra ${fig.n} phần.` }
    case 'pies':
      return {
        type: 'pies',
        items: Array.from({ length: Math.min(fig.count, 4) }, () => ({ n: 1, d: fig.d })),
        title: `Mỗi bạn được ${F(fig.count, fig.d)} cái bánh`,
        speech: `Mỗi cái bánh chia thành ${fig.d} phần, mỗi bạn lấy một phần của mỗi cái bánh.`,
      }
    case 'fracBars':
      return { type: 'pies', items: fig.items.slice(0, 4).map(({ n, d, color }) => ({ n, d, color })), title: 'So sánh bằng bánh 3D', speech: 'Phần nhô lên là phần được lấy ra của mỗi chiếc bánh.' }
    case 'areaModel':
      return { type: 'pies', items: [{ n: fig.a, d: fig.b }, { n: fig.c, d: fig.d, color: '#5b6cff' }], title: `Hai phân số ${F(fig.a, fig.b)} và ${F(fig.c, fig.d)}`, speech: 'Phần nhô lên là phần được lấy ra của mỗi chiếc bánh.' }
    case 'flip':
      return { type: 'pies', items: [{ n: fig.a[0], d: fig.a[1] }, { n: fig.b[0], d: fig.b[1], color: '#5b6cff' }], title: `Hai phân số ${F(...fig.a)} và ${F(...fig.b)}`, speech: 'Phần nhô lên là phần được lấy ra của mỗi chiếc bánh.' }
    default:
      return { type: 'cubes', title: 'Mô hình 3D', speech: 'Em hãy quan sát mô hình thật kĩ nhé.' }
  }
}
