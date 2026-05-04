/* ====== CẤU HÌNH ====== */
const donViBanHanh = "CAP";

const maLoai = {
    "Công văn": "",
    "Báo cáo": "BC-",
    "Kế hoạch": "KH-",
    "Quyết định": "QĐ-",
    "Chương trình": "CTr-",
    "Tờ trình": "TTr-",
    "Quy chế": "QC-",
    "Nghị quyết": "NQ-",
    "Quy định": "QD-",
    "Thông báo": "TB-",
    "Hướng dẫn": "HD-",
    "Giấy ủy quyền": "GUQ-",
    "Giấy mời": "GM-",
    "Giấy giới thiệu": "GGT-",
    "Phương án": "PA-",
    "Biên bản": "BB-"
};

const dsNguoiKy = ["Đ/c Nghĩa","Đ/c Tú","Đ/c Dũng","Đ/c Hoàn","Đ/c Ân","Đ/c Dân"];
const dsDonVi = ["TH","AN","CSKV","PCTP","CSTT"];

/* ====== DOM ====== */
const noinhanEl = () => document.getElementById("noinhan");
const loaiEl = () => document.getElementById("loai");
const ngayEl = () => document.getElementById("ngay");
const trichyeuEl = () => document.getElementById("trichyeu");
const nguoikyEl = () => document.getElementById("nguoiky");
const donviEl = () => document.getElementById("donvi");
const ketquaEl = () => document.getElementById("ketqua");

/* ====== KHỞI TẠO ====== */
window.onload = function () {
    khoiTaoSelect();
    hienDanhSach();
};

/* ====== DROPDOWN ====== */
function khoiTaoSelect() {
    loaiEl().innerHTML = `<option value="">-- Chọn loại --</option>` +
        Object.keys(maLoai).map(l => `<option value="${l}">${l}</option>`).join("");

    nguoikyEl().innerHTML = `<option value="">-- Người ký --</option>` +
        dsNguoiKy.map(n => `<option value="${n}">${n}</option>`).join("");

    donviEl().innerHTML = `<option value="">-- Đơn vị --</option>` +
        dsDonVi.map(d => `<option value="${d}">${d}</option>`).join("");
}

/* ====== FIREBASE ====== */
function layDuLieu(callback) {
    db.ref("vanbanthuong").once("value").then(snap => {
        const raw = snap.val();
        callback(raw ? Object.values(raw) : []);
    });
}

function luuDuLieu(vb) {
    return db.ref("vanbanthuong").push(vb);
}

/* ====== CẤP SỐ ====== */
function capSo() {
    const loai = loaiEl().value;
    const ngay = ngayEl().value;
    const trichyeu = trichyeuEl().value.trim();
    const nguoiky = nguoikyEl().value;
    const donvi = donviEl().value;
    const noinhan = noinhanEl().value.trim();

    if (!loai || !ngay || !trichyeu || !nguoiky || !donvi || !noinhan) {
        alert("Nhập đầy đủ!");
        return;
    }

    const nam = new Date(ngay).getFullYear();
    const ngayNhap = new Date(ngay);
    // ❗ Không cho nhập ngày trong tương lai
    const homNay = new Date();
    homNay.setHours(0, 0, 0, 0);

    const ngayNhapDate = new Date(ngayNhap);
    ngayNhapDate.setHours(0, 0, 0, 0);

    if (ngayNhapDate > homNay) {
    alert("Không được nhập ngày trong tương lai!");
    return;
    }

    layDuLieu(data => {

        const ds = data.filter(v => v.Loai === loai && v.Nam === nam);

        if (ds.length > 0) {
            const maxDate = new Date(Math.max(...ds.map(v => new Date(v.Ngay))));
            if (ngayNhap < maxDate) {
                alert("Không được lùi ngày!");
                return;
            }
        }

        let stt = ds.length > 0 ? Math.max(...ds.map(v => v.SoThuTu)) + 1 : 1;

        const soHieu = String(stt).padStart(2,"0") + "/" +
            maLoai[loai] + donViBanHanh + "-" + donvi;

        const vb = {
            SoThuTu: stt,
            SoHieu: soHieu,
            Loai: loai,
            Nam: nam,
            Ngay: ngay,
            TrichYeu: trichyeu,
            NguoiKy: nguoiky,
            DonViSoanThao: donvi,
            NoiNhan: noinhan
        };

        luuDuLieu(vb).then(() => {
            hienPopup(soHieu, ngay);
            ketquaEl().innerText = "Đã cấp: " + soHieu;
            hienDanhSach();
            lamTrongForm();
        });

    });
}

/* ====== DANH SÁCH ====== */
function hienDanhSach() {
    db.ref("vanbanthuong").on("value", snap => {
        const data = snap.val() ? Object.values(snap.val()) : [];
        const khung = document.getElementById("dsVanBan");
        khung.innerHTML = "";

        Object.keys(maLoai).forEach(loai => {
            const ds = data.filter(v => v.Loai === loai)
                .sort((a,b)=>b.SoThuTu-a.SoThuTu)
                .slice(0,5);

            if (ds.length === 0) return;

            let html = `<h4>${loai}</h4><table><tr>
                <th>STT</th><th>Số</th><th>Ngày</th><th>Trích yếu</th>
                <th>Người ký</th><th>Đơn vị soạn thảo</th><th>Nơi nhận</th></tr>`;

            ds.forEach(v=>{
                html += `<tr>
                    <td>${v.SoThuTu}</td>
                    <td>${v.SoHieu}</td>
                    <td>${new Date(v.Ngay).toLocaleDateString("vi-VN")}</td>
                    <td>${v.TrichYeu}</td>
                    <td>${v.NguoiKy}</td>
                    <td>${v.DonViSoanThao}</td>
                    <td>${v.NoiNhan}</td>
                </tr>`;
            });

            html += "</table>";
            khung.innerHTML += html;
        });
    });
}

/* ====== KHÁC ====== */
function lamTrongForm(){
    loaiEl().value="";
    ngayEl().value="";
    trichyeuEl().value="";
    nguoikyEl().value="";
    donviEl().value="";
    noinhanEl().value="";
}

function hienPopup(so,ngay){
    document.getElementById("popupSo").innerText="Số: "+so;
    document.getElementById("popupNgay").innerText=
        "Ngày: "+new Date(ngay).toLocaleDateString("vi-VN");
    document.getElementById("popupOverlay").style.display="block";
}

function dongPopup(){
    document.getElementById("popupOverlay").style.display="none";
}
function xuatExcel() {
    layDuLieu(data => {

        if (data.length === 0) {
            alert("Chưa có dữ liệu!");
            return;
        }

        // 👉 Sắp xếp lại thứ tự cột
        const newData = data.map(v => ({
            "STT": v.SoThuTu,
            "Số hiệu": v.SoHieu,
            "Loại": v.Loai,
            "Ngày": v.Ngay,
            "Trích yếu": v.TrichYeu,
            "Người ký": v.NguoiKy,
            "Đơn vị soạn thảo": v.DonViSoanThao,
            "Nơi nhận": v.NoiNhan
        }));

        const ws = XLSX.utils.json_to_sheet(newData);

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "SoVanBan");

        XLSX.writeFile(wb, "SO_CAP_VAN_BAN.xlsx");

    });
}
const MAT_KHAU_XOA = "Dat@123";

function xoaDuLieu() {
    const pass = prompt("🔐 Nhập mật khẩu để xoá:");

    if (pass === null) return;

    if (pass !== MAT_KHAU_XOA) {
        alert("❌ Sai mật khẩu!");
        return;
    }

    if (!confirm("⚠️ Xoá toàn bộ dữ liệu?")) return;

    db.ref("vanbanthuong").remove()
    .then(() => {
        alert("✅ Đã xoá!");
        hienDanhSach();
    })
    .catch(err => {
        console.error(err);
        alert("❌ Lỗi xoá dữ liệu!");
    });
}