// Phần lý thuyết cho từng chủ đề: ghi nhớ, hình minh hoạ, ví dụ
import {
  FracBar, FracCircle, AreaModel, PlaceValueTable, NumberLine, RoundLine, DotPairs, DotGrid, DotGroups,
  Column, LongDivision, TapeDiagram, Bars, UnitLadder, Grid10, Clock, AngleFig, Shape, RectGrid,
} from '../components/figures.jsx'
import { docSo } from '../lib/docSo.js'

import { Fr, Remember, Example, Fig, Row, Note } from './blocks.jsx'

// ---------- Nội dung ----------
export const THEORY = {
  // ===== SỐ TỰ NHIÊN =====
  'doc-viet-so': () => (
    <>
      <Remember>
        <ul>
          <li>Tách số thành từng <b>lớp</b> (3 chữ số một lớp) tính từ phải sang trái: lớp đơn vị, lớp nghìn, lớp triệu.</li>
          <li><b>Đọc</b> từ trái sang phải: đọc số có ba chữ số của từng lớp rồi thêm tên lớp (triệu, nghìn).</li>
          <li><b>Viết</b> số: viết lần lượt từng lớp, lớp nào thiếu hàng thì viết chữ số 0.</li>
        </ul>
      </Remember>
      <Fig caption="Số 32 516 408 trong bảng hàng – lớp">
        <PlaceValueTable number={32516408} />
      </Fig>
      <Example>
        <p><b>32 516 408</b> đọc là: <i>{docSo(32516408)}</i>.</p>
        <p><b>5 020 107</b> đọc là: <i>{docSo(5020107)}</i>.</p>
      </Example>
      <Note>
        Cách đọc đặc biệt: 21 → hai mươi <b>mốt</b>; 15 → mười <b>lăm</b>; 25 → hai mươi <b>lăm</b>; 105 → một trăm <b>linh</b> năm.
      </Note>
    </>
  ),

  'hang-lop': () => (
    <>
      <Remember>
        <ul>
          <li><b>Lớp đơn vị</b> gồm: hàng đơn vị, hàng chục, hàng trăm.</li>
          <li><b>Lớp nghìn</b> gồm: hàng nghìn, hàng chục nghìn, hàng trăm nghìn.</li>
          <li><b>Lớp triệu</b> gồm: hàng triệu, hàng chục triệu, hàng trăm triệu.</li>
          <li>Mỗi hàng gấp <b>10 lần</b> hàng thấp hơn liền sau nó.</li>
          <li><b>Giá trị</b> của một chữ số phụ thuộc vào <b>vị trí</b> (hàng) của nó.</li>
        </ul>
      </Remember>
      <Fig caption="Chữ số 7 trong số 4 725 380 đứng ở hàng trăm nghìn">
        <PlaceValueTable number={4725380} highlight={3} />
      </Fig>
      <Example>
        <p>Trong số <b>4 725 380</b>: chữ số 7 thuộc hàng trăm nghìn, lớp nghìn → giá trị là <b>700 000</b>.</p>
        <p>Chữ số 4 thuộc hàng triệu → giá trị là <b>4 000 000</b>.</p>
      </Example>
    </>
  ),

  'cau-tao-so': () => (
    <>
      <Remember>
        <ul>
          <li>Mỗi số đều viết được thành <b>tổng</b> giá trị các chữ số của nó.</li>
          <li>Chữ số 0 có giá trị bằng 0 nên có thể bỏ qua trong tổng.</li>
        </ul>
      </Remember>
      <Fig caption="47 352 trong bảng hàng – lớp">
        <PlaceValueTable number={47352} />
      </Fig>
      <Example>
        <p><b>47 352</b> = 40 000 + 7 000 + 300 + 50 + 2</p>
        <p><b>305 008</b> = 300 000 + 5 000 + 8</p>
        <p>Ngược lại: 60 000 + 4 000 + 90 + 1 = <b>64 091</b> (hàng trăm không có → viết 0).</p>
      </Example>
    </>
  ),

  'lien-truoc-sau': () => (
    <>
      <Remember>
        <ul>
          <li><b>Số liền sau</b> = số đó <b>+ 1</b>.</li>
          <li><b>Số liền trước</b> = số đó <b>− 1</b>.</li>
          <li>Hai số tự nhiên liên tiếp hơn kém nhau 1 đơn vị. Số 0 không có số liền trước.</li>
        </ul>
      </Remember>
      <Fig caption="Trên tia số: số liền trước bên trái, số liền sau bên phải">
        <NumberLine start={99997} count={6} marks={{ 99998: { label: 'liền trước', color: '#5b6cff' }, 99999: { label: 'số đã cho' }, 100000: { label: 'liền sau', color: '#2fbf71' } }} />
      </Fig>
      <Example>
        <p>Số liền sau của 99 999 là <b>100 000</b>. Số liền trước của 99 999 là <b>99 998</b>.</p>
      </Example>
    </>
  ),

  'chan-le': () => (
    <>
      <Remember>
        <ul>
          <li><b>Số chẵn</b> có chữ số tận cùng là <b>0, 2, 4, 6, 8</b>.</li>
          <li><b>Số lẻ</b> có chữ số tận cùng là <b>1, 3, 5, 7, 9</b>.</li>
          <li>Hai số chẵn (hoặc hai số lẻ) liên tiếp hơn kém nhau 2 đơn vị.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="6 chấm ghép đủ đôi → 6 là số chẵn"><DotPairs n={6} /></Fig>
        <Fig caption="7 chấm còn thừa 1 → 7 là số lẻ"><DotPairs n={7} /></Fig>
      </Row>
      <Example>
        <p>Chỉ cần nhìn <b>chữ số cuối cùng</b>: 3 45<b>8</b> là số chẵn; 120 46<b>7</b> là số lẻ.</p>
      </Example>
    </>
  ),

  'so-sanh': () => (
    <>
      <Remember>
        <ul>
          <li>Số nào có <b>nhiều chữ số hơn</b> thì lớn hơn.</li>
          <li>Nếu hai số có cùng số chữ số: so sánh <b>từng cặp chữ số từ trái sang phải</b>. Gặp cặp đầu tiên khác nhau, số nào có chữ số lớn hơn thì lớn hơn.</li>
          <li>Nếu tất cả các cặp chữ số đều bằng nhau thì hai số bằng nhau.</li>
        </ul>
      </Remember>
      <Example>
        <div className="compare">
          <div>6 5<span className="hl-digit">3</span>8 210</div>
          <div>6 5<span className="hl-digit">2</span>9 999</div>
        </div>
        <p>Hàng triệu: 6 = 6; hàng trăm nghìn: 5 = 5; hàng chục nghìn: <b>3 &gt; 2</b>. Vậy 6 538 210 &gt; 6 529 999.</p>
      </Example>
      <Example title="Ví dụ 2">
        <p>1 000 000 &gt; 999 999 vì 1 000 000 có 7 chữ số, 999 999 chỉ có 6 chữ số.</p>
      </Example>
    </>
  ),

  'lon-nhat': () => (
    <>
      <Remember>
        <ul>
          <li>So sánh các số với nhau (theo cách so sánh số) để tìm số lớn nhất, số bé nhất.</li>
          <li>Sắp xếp <b>từ bé đến lớn</b>: viết số bé nhất trước. Sắp xếp <b>từ lớn đến bé</b>: viết số lớn nhất trước.</li>
        </ul>
      </Remember>
      <Fig caption="Số càng về bên phải tia số thì càng lớn">
        <NumberLine start={45000} step={1000} count={6} labelEvery={1} marks={{ 46000: { label: 'bé nhất', color: '#5b6cff' }, 48000: {}, 50000: { label: 'lớn nhất', color: '#2fbf71' } }} />
      </Fig>
      <Example>
        <p>Các số: 48 000; 50 000; 46 000.</p>
        <p>Từ bé đến lớn: <b>46 000; 48 000; 50 000</b>. Số lớn nhất là 50 000.</p>
      </Example>
    </>
  ),

  'lam-tron': () => (
    <>
      <Remember>
        <ul>
          <li>Muốn làm tròn đến một hàng, ta xét <b>chữ số ngay bên phải</b> hàng đó.</li>
          <li>Nếu chữ số đó <b>bé hơn 5</b> (0, 1, 2, 3, 4) → giữ nguyên chữ số hàng làm tròn.</li>
          <li>Nếu chữ số đó <b>từ 5 trở lên</b> (5, 6, 7, 8, 9) → cộng thêm 1 vào chữ số hàng làm tròn.</li>
          <li>Các chữ số bên phải hàng làm tròn đều thay bằng <b>0</b>.</li>
        </ul>
      </Remember>
      <Fig caption="42 680 gần 43 000 hơn 42 000">
        <RoundLine low={42000} high={43000} value={42680} />
      </Fig>
      <Example>
        <p>Làm tròn 42 680 đến hàng nghìn: chữ số hàng trăm là <b>6</b> (≥ 5) → <b>43 000</b>.</p>
        <p>Làm tròn 3 <b>2</b>41 500 đến hàng trăm nghìn: chữ số hàng chục nghìn là <b>4</b> (&lt; 5) → <b>3 200 000</b>.</p>
      </Example>
    </>
  ),

  'bieu-thuc-chu': () => (
    <>
      <Remember>
        <ul>
          <li>Biểu thức chứa chữ là biểu thức có các số, dấu phép tính và <b>chữ</b> (a, b, c…).</li>
          <li>Mỗi lần <b>thay chữ bằng số</b>, ta tính được <b>một giá trị</b> của biểu thức.</li>
          <li>Thứ tự tính: trong ngoặc trước → nhân, chia → cộng, trừ.</li>
        </ul>
      </Remember>
      <table className="lesson-table">
        <thead><tr><th>a</th><th>a × 3 + 2</th></tr></thead>
        <tbody>
          <tr><td>1</td><td>1 × 3 + 2 = 5</td></tr>
          <tr><td>4</td><td>4 × 3 + 2 = 14</td></tr>
          <tr><td>10</td><td>10 × 3 + 2 = 32</td></tr>
        </tbody>
      </table>
      <Example>
        <p>Tính giá trị của (a + b) × 2 với a = 15, b = 5:</p>
        <p>(15 + 5) × 2 = 20 × 2 = <b>40</b>.</p>
      </Example>
    </>
  ),

  // ===== PHÉP TÍNH =====
  'cong-tru': () => (
    <>
      <Remember>
        <ul>
          <li><b>Đặt tính</b>: viết các chữ số cùng hàng thẳng cột với nhau.</li>
          <li><b>Tính</b> từ phải sang trái (từ hàng đơn vị). Cộng được 10 trở lên thì <b>nhớ 1</b> sang hàng bên trái; trừ không đủ thì <b>mượn</b> 1 chục rồi trả ở hàng bên trái.</li>
          <li>Thử lại phép trừ: lấy hiệu cộng số trừ, được số bị trừ là đúng.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="Phép cộng"><Column a={367589} b={42816} op="+" result={410405} /></Fig>
        <Fig caption="Phép trừ"><Column a={647253} b={285749} op="−" result={361504} /></Fig>
      </Row>
    </>
  ),

  nhan: () => (
    <>
      <Remember>
        <ul>
          <li><b>Nhân với số có một chữ số</b>: đặt tính, nhân lần lượt từ phải sang trái, nhớ sang hàng tiếp theo.</li>
          <li><b>Nhân với số có hai chữ số</b>: tính hai <b>tích riêng</b>; tích riêng thứ hai viết <b>lùi sang trái một cột</b>; rồi cộng hai tích riêng.</li>
          <li><b>Nhân với 10, 100, 1 000</b>: chỉ việc viết thêm 1, 2, 3 chữ số 0 vào bên phải.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="Nhân với số có một chữ số"><Column a={24153} b={4} op="×" result={96612} /></Fig>
        <Fig caption="Hai tích riêng, tích thứ hai lùi một cột"><Column a={157} b={23} op="×" partials={[471, 314]} result={3611} /></Fig>
      </Row>
      <Example>
        <p>36 × 100 = <b>3 600</b>; 52 × 1 000 = <b>52 000</b>.</p>
      </Example>
    </>
  ),

  chia: () => (
    <>
      <Remember>
        <ul>
          <li>Đặt tính rồi chia lần lượt <b>từ trái sang phải</b>. Mỗi lượt: <b>chia → nhân → trừ</b>, rồi <b>hạ</b> chữ số tiếp theo.</li>
          <li>Với số chia có hai chữ số, <b>ước lượng</b> thương bằng cách làm tròn (ví dụ 67 : 21 ≈ 6 : 2 = 3).</li>
          <li><b>Số dư luôn bé hơn số chia.</b></li>
          <li>Chia cho 10, 100, 1 000 (số bị chia tận cùng bằng 0): bỏ bớt 1, 2, 3 chữ số 0 ở bên phải.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="672 : 21 = 32"><LongDivision dividend={672} divisor={21} /></Fig>
        <Fig caption="9 184 : 4 = 2 296"><LongDivision dividend={9184} divisor={4} /></Fig>
      </Row>
      <Example title="Cách làm 672 : 21">
        <p>67 chia 21 được 3, viết 3; 3 × 21 = 63; 67 − 63 = 4.</p>
        <p>Hạ 2 được 42; 42 chia 21 được 2, viết 2; 2 × 21 = 42; 42 − 42 = 0.</p>
      </Example>
    </>
  ),

  'tinh-chat': () => (
    <>
      <Remember>
        <ul>
          <li><b>Giao hoán</b>: a + b = b + a; a × b = b × a (đổi chỗ, kết quả không đổi).</li>
          <li><b>Kết hợp</b>: (a + b) + c = a + (b + c); (a × b) × c = a × (b × c).</li>
          <li><b>Nhân một số với một tổng</b>: a × (b + c) = a × b + a × c.</li>
          <li>Mẹo tính nhanh: ghép các số có tổng tròn chục, tròn trăm; ghép 2 × 5 = 10, 4 × 25 = 100, 8 × 125 = 1 000.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="3 hàng × 5 chấm = 15"><DotGrid rows={3} cols={5} /></Fig>
        <Fig caption="5 hàng × 3 chấm = 15"><DotGrid rows={5} cols={3} color="#ff8a3d" /></Fig>
      </Row>
      <Example>
        <p>25 × 37 × 4 = (25 × 4) × 37 = 100 × 37 = <b>3 700</b></p>
        <p>68 + 245 + 32 = (68 + 32) + 245 = 100 + 245 = <b>345</b></p>
        <p>17 × 64 + 17 × 36 = 17 × (64 + 36) = 17 × 100 = <b>1 700</b></p>
      </Example>
    </>
  ),

  'tong-hieu': () => (
    <>
      <Remember>
        <ul>
          <li><b>Số lớn</b> = (Tổng + Hiệu) : 2</li>
          <li><b>Số bé</b> = (Tổng − Hiệu) : 2</li>
          <li>Nên vẽ <b>sơ đồ đoạn thẳng</b> trước khi giải. Tìm được số này thì có thể lấy tổng trừ đi để tìm số kia.</li>
        </ul>
      </Remember>
      <Fig caption="Bớt phần hơn (hiệu) thì hai đoạn bằng nhau">
        <TapeDiagram big={40} small={30} sum={70} diff={10} />
      </Fig>
      <Example>
        <p>Tổng hai số là 70, hiệu là 10.</p>
        <p>Số lớn: (70 + 10) : 2 = <b>40</b>. Số bé: 70 − 40 = <b>30</b>.</p>
      </Example>
    </>
  ),

  'trung-binh-cong': () => (
    <>
      <Remember>
        <ul>
          <li>Muốn tìm <b>số trung bình cộng</b> của nhiều số, ta tính <b>tổng các số đó</b> rồi <b>chia cho số các số hạng</b>.</li>
          <li>Trung bình cộng giống như "san đều" các số cho bằng nhau.</li>
        </ul>
      </Remember>
      <Fig caption="Ba bạn đọc 3, 5 và 7 quyển sách — trung bình mỗi bạn 5 quyển">
        <Bars data={[['An', 3], ['Bình', 5], ['Chi', 7]]} avg={5} />
      </Fig>
      <Example>
        <p>(3 + 5 + 7) : 3 = 15 : 3 = <b>5</b>.</p>
      </Example>
    </>
  ),

  'rut-ve-don-vi': () => (
    <>
      <Remember>
        <ul>
          <li><b>Bước 1</b> (rút về đơn vị): tìm giá trị <b>một phần</b> — thực hiện phép <b>chia</b>.</li>
          <li><b>Bước 2</b>: tìm giá trị <b>nhiều phần</b> — thực hiện phép <b>nhân</b>.</li>
        </ul>
      </Remember>
      <Fig caption="3 hộp có 12 cái bánh → 1 hộp có 4 cái bánh">
        <DotGroups groups={3} per={4} active={1} emoji="🍪" />
      </Fig>
      <Example>
        <p>3 hộp bánh như nhau có 12 cái bánh. Hỏi 5 hộp như thế có bao nhiêu cái bánh?</p>
        <p>1 hộp có: 12 : 3 = 4 (cái bánh)</p>
        <p>5 hộp có: 4 × 5 = <b>20</b> (cái bánh)</p>
      </Example>
    </>
  ),

  // ===== ĐO LƯỜNG =====
  'yen-ta-tan': () => (
    <>
      <Remember>
        <ul>
          <li>1 yến = 10 kg</li>
          <li>1 tạ = 10 yến = 100 kg</li>
          <li>1 tấn = 10 tạ = 1 000 kg</li>
          <li>Hai đơn vị liền nhau hơn kém nhau <b>10 lần</b>.</li>
        </ul>
      </Remember>
      <Fig caption="Đổi từ đơn vị lớn sang đơn vị bé liền sau: nhân 10">
        <UnitLadder units={['tấn', 'tạ', 'yến', 'kg']} factor={10} />
      </Fig>
      <Example>
        <p>3 tạ = <b>300</b> kg; 5 tấn = <b>50</b> tạ; 80 kg = <b>8</b> yến.</p>
      </Example>
    </>
  ),

  'dien-tich-don-vi': () => (
    <>
      <Remember>
        <ul>
          <li>1 dm² là diện tích hình vuông cạnh 1 dm. <b>1 dm² = 100 cm²</b>.</li>
          <li>1 m² là diện tích hình vuông cạnh 1 m. <b>1 m² = 100 dm²</b> = 10 000 cm².</li>
          <li>1 mm² là diện tích hình vuông cạnh 1 mm. <b>1 cm² = 100 mm²</b>.</li>
          <li>Hai đơn vị đo diện tích liền nhau hơn kém nhau <b>100 lần</b>.</li>
        </ul>
      </Remember>
      <Fig caption="Hình vuông cạnh 1 dm gồm 10 × 10 = 100 ô vuông 1 cm²">
        <Grid10 />
      </Fig>
      <Example>
        <p>5 m² = <b>500</b> dm²; 700 cm² = <b>7</b> dm²; 3 cm² = <b>300</b> mm².</p>
      </Example>
    </>
  ),

  'giay-the-ki': () => (
    <>
      <Remember>
        <ul>
          <li><b>1 phút = 60 giây</b>. Kim giây (kim đỏ) chạy một vòng là 60 giây.</li>
          <li><b>1 thế kỉ = 100 năm</b>.</li>
          <li>Từ năm 1 đến năm 100 là thế kỉ I (một); từ năm 101 đến năm 200 là thế kỉ II; … từ năm 2001 đến năm 2100 là thế kỉ XXI.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="Kim giây màu đỏ"><Clock /></Fig>
        <Fig caption="Năm 2001 – 2100 thuộc thế kỉ XXI">
          <NumberLine start={1801} step={100} count={4} marks={{ 2001: { label: 'thế kỉ XXI' } }} />
        </Fig>
      </Row>
      <Example>
        <p>2 phút 15 giây = 2 × 60 + 15 = <b>135</b> giây.</p>
        <p>Năm 1945 thuộc thế kỉ <b>XX</b> (hai mươi) vì 1945 nằm trong khoảng 1901 – 2000.</p>
      </Example>
    </>
  ),

  // ===== HÌNH HỌC =====
  goc: () => (
    <>
      <Remember>
        <ul>
          <li>Đơn vị đo góc là <b>độ</b> (°). Dùng <b>thước đo góc</b> để đo; dùng <b>ê-ke</b> để kiểm tra góc vuông.</li>
          <li><b>Góc nhọn</b> bé hơn góc vuông (bé hơn 90°).</li>
          <li><b>Góc vuông</b> bằng 90°.</li>
          <li><b>Góc tù</b> lớn hơn góc vuông nhưng bé hơn góc bẹt (từ 90° đến 180°).</li>
          <li><b>Góc bẹt</b> bằng 180° (hai cạnh nằm trên một đường thẳng).</li>
        </ul>
      </Remember>
      <div className="fig-grid">
        <Fig caption="Góc nhọn"><AngleFig deg={50} /></Fig>
        <Fig caption="Góc vuông"><AngleFig deg={90} /></Fig>
        <Fig caption="Góc tù"><AngleFig deg={130} /></Fig>
        <Fig caption="Góc bẹt"><AngleFig deg={180} /></Fig>
      </div>
    </>
  ),

  'hinh-hoc-nhan-biet': () => (
    <>
      <Remember>
        <ul>
          <li><b>Hai đường thẳng vuông góc</b> cắt nhau tạo thành 4 góc vuông chung đỉnh.</li>
          <li><b>Hai đường thẳng song song</b> không bao giờ cắt nhau.</li>
          <li><b>Hình bình hành</b> có hai cặp cạnh đối diện song song và bằng nhau.</li>
          <li><b>Hình thoi</b> có hai cặp cạnh đối diện song song và <b>bốn cạnh bằng nhau</b>.</li>
        </ul>
      </Remember>
      <div className="fig-grid">
        <Shape kind="perp" />
        <Shape kind="parallel" />
        <Shape kind="parallelogram" />
        <Shape kind="rhombus" />
      </div>
      <Note>Hình chữ nhật, hình vuông cũng có hai cặp cạnh đối diện song song.</Note>
    </>
  ),

  'chu-vi-dien-tich': () => (
    <>
      <Remember>
        <ul>
          <li>Hình chữ nhật: <b>Chu vi = (dài + rộng) × 2</b>; <b>Diện tích = dài × rộng</b>.</li>
          <li>Hình vuông: <b>Chu vi = cạnh × 4</b>; <b>Diện tích = cạnh × cạnh</b>.</li>
          <li>Chiều dài và chiều rộng phải <b>cùng đơn vị đo</b>. Diện tích có đơn vị cm², dm², m²…</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption="Diện tích = 5 × 3 = 15 cm²"><RectGrid w={5} h={3} /></Fig>
        <Fig caption="Diện tích = 3 × 3 = 9 cm²"><RectGrid w={3} h={3} square /></Fig>
      </Row>
      <Example>
        <p>Hình chữ nhật dài 5 cm, rộng 3 cm: chu vi (5 + 3) × 2 = <b>16 cm</b>; diện tích 5 × 3 = <b>15 cm²</b>.</p>
      </Example>
    </>
  ),

  // ===== THỐNG KÊ =====
  'day-so-lieu': () => (
    <>
      <Remember>
        <ul>
          <li><b>Dãy số liệu</b> là các số được ghi lại khi thu thập thông tin (chiều cao, cân nặng, điểm số…).</li>
          <li>Có thể <b>đếm</b> số các số liệu, tìm số lớn nhất, bé nhất, <b>sắp xếp</b> dãy số liệu.</li>
          <li><b>Số lần xuất hiện</b> của một sự kiện: kiểm đếm xem sự kiện đó xảy ra bao nhiêu lần.</li>
        </ul>
      </Remember>
      <Fig caption="Số lần lấy được bóng mỗi màu (sau 10 lần lấy)">
        <Bars data={[['Đỏ', 4], ['Xanh', 3], ['Vàng', 3]]} />
      </Fig>
      <Example>
        <p>Chiều cao (cm) của 5 bạn: 132; 128; 140; 135; 128.</p>
        <p>Dãy có <b>5</b> số liệu. Cao nhất 140 cm, thấp nhất 128 cm. Số 128 xuất hiện <b>2</b> lần.</p>
      </Example>
    </>
  ),

  // ===== PHÂN SỐ =====
  'khai-niem-ps': () => (
    <>
      <Remember>
        <ul>
          <li>Phân số gồm <b>tử số</b> (viết trên gạch ngang) và <b>mẫu số</b> (viết dưới gạch ngang).</li>
          <li><b>Mẫu số</b> cho biết hình được chia thành bao nhiêu phần <b>bằng nhau</b>; <b>tử số</b> cho biết đã lấy (tô màu) bao nhiêu phần.</li>
          <li>Mẫu số là số tự nhiên khác 0.</li>
        </ul>
      </Remember>
      <Row>
        <Fig caption={<>Tô 3 phần trong 4 phần bằng nhau: <Fr n={3} d={4} /></>}><FracCircle n={3} d={4} /></Fig>
        <Fig caption={<>Tô 2 phần trong 5 phần bằng nhau: <Fr n={2} d={5} /></>}><FracBar n={2} d={5} width={250} /></Fig>
      </Row>
      <Example>
        <p><Fr n={3} d={4} /> đọc là <i>ba phần tư</i>; tử số là 3, mẫu số là 4.</p>
      </Example>
    </>
  ),

  'ps-phep-chia': () => (
    <>
      <Remember>
        <ul>
          <li>Thương của phép chia số tự nhiên cho số tự nhiên (khác 0) có thể viết thành <b>phân số</b>: <b>số bị chia là tử số, số chia là mẫu số</b>.</li>
          <li>Mọi số tự nhiên viết được thành phân số có mẫu số là 1: 5 = <Fr n={5} d={1} />.</li>
        </ul>
      </Remember>
      <Fig caption={<>Chia đều 3 cái bánh cho 4 bạn — mỗi bạn được <Fr n={3} d={4} /> cái bánh</>}>
        <Row>
          <FracCircle n={1} d={4} size={90} color="#ff8a3d" />
          <FracCircle n={1} d={4} size={90} color="#ff8a3d" />
          <FracCircle n={1} d={4} size={90} color="#ff8a3d" />
        </Row>
      </Fig>
      <Example>
        <p>3 : 4 = <Fr n={3} d={4} />; 7 : 9 = <Fr n={7} d={9} />; 8 : 2 = <Fr n={8} d={2} /> = 4.</p>
      </Example>
    </>
  ),

  'rut-gon': () => (
    <>
      <Remember>
        <ul>
          <li>Nếu nhân (hoặc chia) cả tử số và mẫu số với cùng một số tự nhiên khác 0 thì được phân số <b>bằng</b> phân số đã cho.</li>
          <li><b>Rút gọn</b>: chia cả tử số và mẫu số cho cùng một số tự nhiên lớn hơn 1.</li>
          <li>Rút gọn đến khi không chia tiếp được nữa → <b>phân số tối giản</b>.</li>
        </ul>
      </Remember>
      <Fig caption={<>Phần tô màu bằng nhau: <Fr n={6} d={8} /> = <Fr n={3} d={4} /></>}>
        <FracBar n={6} d={8} width={280} />
        <FracBar n={3} d={4} width={280} color="#2fbf71" />
      </Fig>
      <Example>
        <p><Fr n={18} d={24} /> = <Fr n="18 : 6" d="24 : 6" /> = <Fr n={3} d={4} />. Phân số <Fr n={3} d={4} /> là phân số tối giản.</p>
      </Example>
    </>
  ),

  'quy-dong': () => (
    <>
      <Remember>
        <ul>
          <li><b>Quy đồng mẫu số</b> là làm cho các phân số có <b>cùng mẫu số</b> mà giá trị không đổi.</li>
          <li>Nếu mẫu số này <b>chia hết</b> cho mẫu số kia: lấy mẫu số lớn làm mẫu số chung, chỉ cần quy đồng phân số còn lại.</li>
          <li>Cách chung: nhân cả tử và mẫu của phân số thứ nhất với mẫu của phân số thứ hai, và ngược lại.</li>
        </ul>
      </Remember>
      <Fig caption={<>Quy đồng <Fr n={1} d={2} /> và <Fr n={1} d={3} />, mẫu số chung là 6</>}>
        <FracBar n={3} d={6} width={280} label="1/2 = 3/6" />
        <FracBar n={2} d={6} width={280} color="#5b6cff" label="1/3 = 2/6" />
      </Fig>
      <Example>
        <p><Fr n={2} d={3} /> và <Fr n={5} d={6} />: vì 6 chia hết cho 3 nên <Fr n={2} d={3} /> = <Fr n="2 × 2" d="3 × 2" /> = <Fr n={4} d={6} />; giữ nguyên <Fr n={5} d={6} />.</p>
      </Example>
    </>
  ),

  'so-sanh-ps': () => (
    <>
      <Remember>
        <ul>
          <li><b>Cùng mẫu số</b>: phân số nào có <b>tử số lớn hơn</b> thì lớn hơn.</li>
          <li><b>Khác mẫu số</b>: quy đồng mẫu số rồi so sánh tử số.</li>
          <li>So sánh với 1: tử số bé hơn mẫu số → phân số bé hơn 1; tử bằng mẫu → bằng 1; tử lớn hơn mẫu → lớn hơn 1.</li>
        </ul>
      </Remember>
      <Fig caption={<><Fr n={3} d={5} /> &lt; <Fr n={4} d={5} /> vì 3 &lt; 4</>}>
        <FracBar n={3} d={5} width={280} />
        <FracBar n={4} d={5} width={280} color="#5b6cff" />
      </Fig>
      <Example>
        <p>So sánh <Fr n={2} d={3} /> và <Fr n={3} d={4} />: quy đồng được <Fr n={8} d={12} /> và <Fr n={9} d={12} />. Vì 8 &lt; 9 nên <Fr n={2} d={3} /> &lt; <Fr n={3} d={4} />.</p>
      </Example>
    </>
  ),

  'cong-ps': () => (
    <>
      <Remember>
        <ul>
          <li><b>Cùng mẫu số</b>: cộng hai tử số với nhau, <b>giữ nguyên mẫu số</b>.</li>
          <li><b>Khác mẫu số</b>: quy đồng mẫu số rồi cộng như trên.</li>
          <li>Kết quả nên rút gọn về phân số tối giản.</li>
        </ul>
      </Remember>
      <Fig caption={<><Fr n={2} d={7} /> + <Fr n={3} d={7} /> = <Fr n={5} d={7} /></>}>
        <svg viewBox="0 0 304 54" className="fig" style={{ maxWidth: 304 }} role="img" aria-label="2/7 cộng 3/7">
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={2 + i * (300 / 7)} y="2" width={300 / 7} height="50" fill={i < 2 ? '#ffc93c' : i < 5 ? '#5b6cff' : '#fff'} stroke="#2b2d42" strokeWidth="2" />
          ))}
        </svg>
      </Fig>
      <Example>
        <p><Fr n={1} d={2} /> + <Fr n={1} d={3} /> = <Fr n={3} d={6} /> + <Fr n={2} d={6} /> = <Fr n={5} d={6} /></p>
      </Example>
    </>
  ),

  'tru-ps': () => (
    <>
      <Remember>
        <ul>
          <li><b>Cùng mẫu số</b>: lấy tử số thứ nhất trừ tử số thứ hai, <b>giữ nguyên mẫu số</b>.</li>
          <li><b>Khác mẫu số</b>: quy đồng mẫu số rồi trừ như trên.</li>
        </ul>
      </Remember>
      <Fig caption={<><Fr n={5} d={6} /> − <Fr n={2} d={6} /> = <Fr n={3} d={6} /> = <Fr n={1} d={2} /></>}>
        <svg viewBox="0 0 304 54" className="fig" style={{ maxWidth: 304 }} role="img" aria-label="5/6 trừ 2/6">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x={2 + i * 50} y="2" width="50" height="50" fill={i < 3 ? '#ffc93c' : i < 5 ? '#ffe9e9' : '#fff'} stroke="#2b2d42" strokeWidth="2" />
              {i >= 3 && i < 5 && <path d={`M ${10 + i * 50} 12 L ${44 + i * 50} 44 M ${44 + i * 50} 12 L ${10 + i * 50} 44`} stroke="#ff5d5d" strokeWidth="3" />}
            </g>
          ))}
        </svg>
      </Fig>
      <Example>
        <p><Fr n={3} d={4} /> − <Fr n={1} d={2} /> = <Fr n={3} d={4} /> − <Fr n={2} d={4} /> = <Fr n={1} d={4} /></p>
      </Example>
    </>
  ),

  'nhan-ps': () => (
    <>
      <Remember>
        <ul>
          <li>Muốn nhân hai phân số: lấy <b>tử số nhân tử số</b>, <b>mẫu số nhân mẫu số</b>.</li>
          <li>Nhân phân số với số tự nhiên: nhân số đó với tử số, giữ nguyên mẫu số.</li>
        </ul>
      </Remember>
      <Fig caption={<>Phần tô đậm: <Fr n={2} d={3} /> × <Fr n={3} d={4} /> = <Fr n={6} d={12} /> = <Fr n={1} d={2} /></>}>
        <AreaModel a={2} b={3} c={3} d={4} />
      </Fig>
      <Example>
        <p><Fr n={2} d={5} /> × <Fr n={3} d={7} /> = <Fr n="2 × 3" d="5 × 7" /> = <Fr n={6} d={35} /></p>
        <p><Fr n={2} d={9} /> × 3 = <Fr n="2 × 3" d={9} /> = <Fr n={6} d={9} /> = <Fr n={2} d={3} /></p>
      </Example>
    </>
  ),

  'chia-ps': () => (
    <>
      <Remember>
        <ul>
          <li><b>Phân số đảo ngược</b>: đổi chỗ tử số và mẫu số. Ví dụ đảo ngược của <Fr n={3} d={4} /> là <Fr n={4} d={3} />.</li>
          <li>Muốn chia hai phân số: lấy phân số thứ nhất <b>nhân với phân số thứ hai đảo ngược</b>.</li>
        </ul>
      </Remember>
      <div className="flip-demo">
        <Fr n={2} d={3} /> <span>:</span> <Fr n={4} d={5} /> <span>=</span> <Fr n={2} d={3} /> <span>×</span>
        <span className="flip"><Fr n={5} d={4} /></span> <span>=</span> <Fr n={10} d={12} /> <span>=</span> <Fr n={5} d={6} />
      </div>
      <Note>Phân số thứ hai được lật ngược (tô màu) rồi chuyển phép chia thành phép nhân.</Note>
    </>
  ),

  'ps-cua-so': () => (
    <>
      <Remember>
        <ul>
          <li>Muốn tìm phân số của một số, ta lấy <b>số đó nhân với phân số</b>.</li>
          <li>Hay: chia số đó cho <b>mẫu số</b> (tìm 1 phần) rồi nhân với <b>tử số</b>.</li>
        </ul>
      </Remember>
      <Fig caption={<><Fr n={2} d={3} /> của 12 cái kẹo: chia 12 thành 3 phần bằng nhau, lấy 2 phần</>}>
        <DotGroups groups={3} per={4} active={2} />
      </Fig>
      <Example>
        <p><Fr n={2} d={3} /> của 12 là: 12 × <Fr n={2} d={3} /> = <b>8</b> (cái kẹo).</p>
      </Example>
    </>
  ),
}
