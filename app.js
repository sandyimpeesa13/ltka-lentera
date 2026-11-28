// LTKA — Lentera | Firebase Web SDK (CDN modular)
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp, doc, getDoc, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// GANTI nilai di bawah dengan konfigurasi dari Firebase Console > Project settings > Your apps.
// Jangan masukkan private key/service-account ke file frontend.
const firebaseConfig = {
  apiKey: "AIzaSyChXSJieXNa5lQQKJ55qEsSE2mCgT2euwU",
  authDomain: "lentera-293c6.firebaseapp.com",
  projectId: "lentera-293c6",
  storageBucket: "lentera-293c6.firebasestorage.app",
  messagingSenderId: "385571113533",
  appId: "1:385571113533:web:a1aa8eff9fca6898e0f854",
  measurementId: "G-TPP1ZCWQ7S"
};

// Email akun guru yang sudah dibuat di Authentication. Email bukan password.
const TEACHER_EMAIL = "sandy.impeesa13@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Paket soal dari dokumen TKA IPS Kelas IX Bab 1 dan 2.
const TKA_QUESTIONS = [
  {
    "t": "Bab 1 — Nenek Moyang Bangsa Indonesia dan Jalur Rempah Nusantara",
    "q": "Para peneliti menemukan bahwa sejumlah bahasa daerah di Indonesia memiliki kemiripan kosakata dan struktur dengan bahasa dalam rumpun Austronesia. Selain itu, ditemukan pula tembikar dengan karakteristik budaya Lapita di wilayah Indonesia bagian timur. Kajian genetika juga menunjukkan adanya keterkaitan DNA mitokondria penduduk Indonesia Timur dengan masyarakat Austronesia di Taiwan.\nBerdasarkan informasi tersebut, teori asal-usul nenek moyang bangsa Indonesia yang paling sesuai adalah ....",
    "o": [
      "Teori Yunan, karena didasarkan pada kemiripan bentuk kapak kuno di Indonesia dan Tiongkok Selatan.",
      "Teori Nusantara, karena manusia purba telah hidup dan berkembang di wilayah Indonesia sejak zaman prasejarah.",
      "Teori Out of Taiwan, karena didukung oleh bukti linguistik, arkeologi, dan genetika yang menghubungkan Taiwan dengan Nusantara.",
      "Teori Out of Africa, karena menjelaskan penyebaran Homo sapiens dari Afrika ke berbagai wilayah dunia.",
      "Teori Deutro Melayu, karena menjelaskan kedatangan kelompok manusia pembawa kebudayaan logam dari wilayah Dongson."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Seorang arkeolog menemukan dua kelompok peninggalan sejarah di wilayah Nusantara. Kelompok pertama berupa kapak persegi dan kapak lonjong yang berkaitan dengan kebudayaan Neolitikum. Kelompok kedua berupa nekara, kapak corong, dan benda-benda dari perunggu yang menunjukkan perkembangan teknologi logam.\nKesimpulan yang paling tepat berdasarkan temuan tersebut adalah ....",
    "o": [
      "Kedua kelompok peninggalan tersebut berasal dari gelombang migrasi yang sama, tetapi memiliki fungsi berbeda.",
      "Kelompok pertama berkaitan dengan Deutro Melayu, sedangkan kelompok kedua berkaitan dengan Proto Melayu.",
      "Kelompok pertama berkaitan dengan Proto Melayu, sedangkan kelompok kedua berkaitan dengan Deutro Melayu.",
      "Kelompok pertama merupakan hasil kebudayaan masyarakat modern, sedangkan kelompok kedua berasal dari masa Paleolitikum.",
      "Kedua kelompok tersebut menunjukkan bahwa masyarakat Nusantara belum mengenal aktivitas pertanian dan perdagangan."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Proses migrasi nenek moyang berlangsung dalam waktu yang panjang. Kedatangan berbagai kelompok manusia dan percampuran antarkelompok membentuk keragaman masyarakat Indonesia. Keragaman tersebut kemudian berkembang menjadi kekayaan budaya sekaligus menghadirkan tantangan dalam kehidupan sosial.\nBerdasarkan ilustrasi tersebut, pilih semua pernyataan yang benar!",
    "o": [
      "Percampuran antarkelompok manusia turut membentuk kemajemukan suku bangsa dan budaya Indonesia.",
      "Keragaman budaya dapat menjadi potensi pengembangan pariwisata dan industri kreatif.",
      "Perbedaan budaya secara otomatis menyebabkan konflik dan tidak dapat diselesaikan melalui kerja sama sosial.",
      "Gotong royong, musyawarah, dan toleransi dapat menjadi modal sosial untuk memperkuat persatuan.",
      "Proses migrasi menyebabkan seluruh masyarakat Indonesia memiliki bahasa dan tradisi yang sama."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Pada masa perdagangan rempah, wilayah Banda dikenal sebagai penghasil pala, sedangkan Ternate dan Tidore dikenal sebagai daerah penghasil cengkih. Komoditas tersebut memiliki nilai jual tinggi sehingga menarik pedagang dari berbagai wilayah, seperti India, Arab, Tiongkok, dan Eropa.\nFaktor utama yang menyebabkan wilayah-wilayah tersebut berkembang menjadi pusat perdagangan adalah ....",
    "o": [
      "Masyarakat Nusantara sepenuhnya bergantung pada barang impor dari bangsa Eropa.",
      "Letak geografis dan kekayaan komoditas rempah menjadikan Nusantara bagian penting dalam jaringan perdagangan maritim.",
      "Seluruh aktivitas perdagangan rempah hanya dilakukan oleh pedagang Eropa setelah kedatangan Portugis.",
      "Perdagangan rempah berkembang karena masyarakat Nusantara tidak memiliki kegiatan pertanian lain.",
      "Jalur perdagangan Nusantara terbentuk karena seluruh kerajaan memiliki sistem pemerintahan yang sama."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Perdagangan rempah tidak hanya menghasilkan keuntungan ekonomi, tetapi juga mendorong interaksi masyarakat Nusantara dengan berbagai bangsa. Interaksi tersebut membawa pengaruh terhadap kehidupan sosial, budaya, dan politik.\nTentukan benar atau salah pernyataan berikut!",
    "o": [
      "Aktivitas perdagangan rempah mendorong berkembangnya pelabuhan dan pusat-pusat perdagangan di Nusantara.",
      "Interaksi antarpedagang hanya menghasilkan pertukaran barang dan tidak memengaruhi kebudayaan masyarakat.",
      "Persaingan untuk menguasai perdagangan rempah dapat mendorong terjadinya konflik dan monopoli perdagangan."
    ],
    "type": "tf"
  },
  {
    "t": "",
    "q": "Indonesia mengekspor hasil perkebunan dan pertambangan ke berbagai negara. Sebaliknya, Indonesia mengimpor sejumlah barang teknologi yang belum dapat diproduksi secara optimal di dalam negeri. Aktivitas tersebut menunjukkan adanya hubungan ekonomi antarnegara.\nBerdasarkan ilustrasi tersebut, pilih semua pernyataan yang benar!",
    "o": [
      "Perbedaan sumber daya alam dapat mendorong terjadinya perdagangan internasional.",
      "Perdagangan internasional dapat memperluas pasar bagi produk dalam negeri.",
      "Ketergantungan berlebihan terhadap barang impor dapat menimbulkan kerentanan ekonomi.",
      "Perdagangan internasional selalu memberikan keuntungan yang sama bagi semua negara tanpa dipengaruhi kemampuan produksi.",
      "Perdagangan internasional dapat menjadi sarana masuknya teknologi dan pengetahuan baru."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Sebuah negara mengalami peningkatan impor produk tekstil. Produk impor tersebut memiliki harga lebih murah dibandingkan produk lokal. Akibatnya, sejumlah industri tekstil kecil mengalami penurunan penjualan dan kesulitan mempertahankan usahanya. Pemerintah ingin melindungi industri dalam negeri sekaligus meningkatkan kemampuan produk lokal agar mampu bersaing di pasar internasional.\nKebijakan yang paling tepat adalah ....",
    "o": [
      "Menghentikan seluruh kegiatan perdagangan internasional agar industri lokal tidak menghadapi persaingan.",
      "Menghapus seluruh kebijakan perlindungan industri dalam negeri dan membebaskan impor tanpa pengawasan.",
      "Memberikan dukungan dan insentif kepada industri lokal serta mendorong peningkatan kualitas dan inovasi produk.",
      "Melarang masyarakat membeli seluruh produk impor tanpa mempertimbangkan kebutuhan konsumen.",
      "Mengurangi kegiatan produksi dalam negeri agar masyarakat semakin bergantung pada produk impor."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Di suatu wilayah terdapat masyarakat dari berbagai suku, agama, dan kelompok budaya. Setiap kelompok memiliki tradisi, bahasa, dan lembaga sosial yang berbeda. Dalam beberapa kegiatan, mereka bekerja sama, tetapi terkadang muncul kesalahpahaman akibat perbedaan kepentingan dan nilai.\nBerdasarkan ilustrasi tersebut, karakteristik masyarakat majemuk yang paling tepat adalah ....",
    "o": [
      "Seluruh kelompok masyarakat memiliki kebudayaan dan sistem nilai yang sama.",
      "Masyarakat terbagi dalam kelompok-kelompok dengan ciri budaya dan kepentingan yang beragam.",
      "Masyarakat tidak membutuhkan interaksi sosial karena setiap kelompok dapat hidup sendiri.",
      "Perbedaan sosial selalu menghilangkan kemungkinan terjadinya kerja sama antarkelompok.",
      "Masyarakat majemuk hanya terbentuk apabila seluruh kelompok memiliki latar belakang ekonomi yang sama."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Indonesia memiliki keragaman suku, bahasa, agama, dan budaya. Dalam perjalanan sejarahnya, kesadaran sebagai satu bangsa berkembang melalui pendidikan, organisasi pergerakan, pengalaman bersama pada masa kolonial, serta lahirnya Sumpah Pemuda.\nBerdasarkan ilustrasi tersebut, pilih semua pernyataan yang tepat!",
    "o": [
      "Kesadaran memiliki tujuan dan identitas kebangsaan bersama dapat memperkuat integrasi nasional.",
      "Pendidikan dan interaksi antarkelompok dapat membantu membangun pemahaman serta solidaritas sosial.",
      "Integrasi nasional hanya dapat diwujudkan dengan menghilangkan seluruh identitas budaya daerah.",
      "Sikap toleransi dan penghargaan terhadap perbedaan dapat memperkuat persatuan bangsa.",
      "Penggunaan kekuasaan dan pemaksaan terhadap kelompok lain merupakan satu-satunya cara membangun integrasi nasional."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Sebuah kota pelabuhan di Nusantara berkembang menjadi tempat pertemuan pedagang dari berbagai daerah dan bangsa. Mereka melakukan transaksi rempah, bertukar informasi, mempelajari bahasa, dan berinteraksi dengan masyarakat setempat. Dalam perkembangannya, sebagian pedagang menetap dan membentuk komunitas baru.\nKesimpulan paling tepat berdasarkan ilustrasi tersebut adalah ....",
    "o": [
      "Perdagangan hanya berfungsi sebagai kegiatan ekonomi sehingga tidak memiliki pengaruh terhadap kehidupan sosial.",
      "Aktivitas perdagangan dapat mendorong mobilitas penduduk, pertukaran budaya, dan terbentuknya masyarakat yang lebih majemuk.",
      "Interaksi perdagangan selalu menghilangkan budaya lokal dan menggantikannya dengan budaya asing.",
      "Perkembangan kota pelabuhan hanya dipengaruhi oleh kekuatan militer kerajaan yang menguasainya.",
      "Masyarakat pelabuhan tidak mengalami perubahan sosial karena seluruh penduduk memiliki pekerjaan yang sama."
    ],
    "type": "single"
  },
  {
    "t": "Bab 2 — Mitigasi Bencana dan Perubahan Sosial Budaya",
    "q": "Dua desa berada di wilayah yang sama dan mengalami gempa bumi dengan kekuatan yang relatif serupa. Desa A memiliki bangunan yang lebih tahan gempa, jalur evakuasi, serta masyarakat yang rutin mengikuti simulasi bencana. Sementara itu, Desa B memiliki banyak bangunan yang tidak memenuhi standar keamanan dan masyarakatnya belum memahami prosedur evakuasi.\nWalaupun menghadapi ancaman gempa yang serupa, Desa B berpotensi mengalami dampak yang lebih besar karena ....",
    "o": [
      "Desa B memiliki ancaman bencana yang pasti lebih tinggi daripada Desa A.",
      "Desa B memiliki tingkat kerentanan lebih tinggi dan kapasitas kesiapsiagaan yang lebih rendah.",
      "Desa A tidak memiliki risiko bencana karena telah melakukan simulasi evakuasi.",
      "Kekuatan gempa selalu menentukan jumlah korban tanpa dipengaruhi kondisi masyarakat.",
      "Desa B berada di luar wilayah yang memiliki potensi ancaman geologi."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Sebuah desa berada di lereng perbukitan dengan kemiringan yang cukup curam. Dalam beberapa minggu terakhir, hujan turun dengan intensitas tinggi. Pepohonan di lereng mulai berkurang karena pembukaan lahan untuk perkebunan. Masyarakat mulai menemukan retakan tanah di sekitar permukiman.\nBerdasarkan kondisi tersebut, ancaman bencana yang perlu diwaspadai adalah ....",
    "o": [
      "Tsunami akibat pergerakan gelombang laut.",
      "Gempa bumi akibat aktivitas gunung api.",
      "Tanah longsor akibat kondisi lereng, curah hujan, dan perubahan tutupan lahan.",
      "Kekeringan akibat meningkatnya curah hujan.",
      "Abrasi pantai akibat gelombang laut."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Pemerintah daerah bersama masyarakat menyusun program pengurangan risiko banjir. Program tersebut meliputi pembangunan tanggul, perbaikan saluran drainase, pendidikan kebencanaan, dan latihan evakuasi bagi masyarakat.\nPilih semua tindakan yang termasuk mitigasi struktural!",
    "o": [
      "Membangun tanggul untuk mengurangi masuknya air ke kawasan permukiman.",
      "Mengadakan sosialisasi mengenai tindakan yang harus dilakukan ketika banjir.",
      "Memperbaiki saluran drainase untuk memperlancar aliran air.",
      "Melaksanakan simulasi evakuasi bagi warga di daerah rawan banjir.",
      "Membangun infrastruktur pengendali banjir di kawasan yang berisiko."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Masyarakat Pulau Simeulue di Aceh mengenal kearifan lokal bernama Smong. Pengetahuan ini diwariskan melalui cerita dan lagu yang mengajarkan masyarakat untuk segera menuju tempat tinggi apabila terjadi gempa besar yang diikuti surutnya air laut secara tiba-tiba.\nTentukan benar atau salah pernyataan berikut!",
    "o": [
      "Smong merupakan contoh mitigasi nonstruktural karena mengandalkan pengetahuan dan pendidikan masyarakat.",
      "Kearifan lokal dapat membantu masyarakat mengenali tanda bahaya dan mengambil tindakan penyelamatan.",
      "Mitigasi bencana hanya dapat dilakukan melalui pembangunan infrastruktur sehingga pengetahuan tradisional tidak memiliki manfaat."
    ],
    "type": "tf"
  },
  {
    "t": "",
    "q": "Sebuah sekolah berada di kawasan rawan gempa bumi. Kepala sekolah bekerja sama dengan BPBD, pemerintah desa, organisasi pemuda, dan masyarakat untuk menyusun program kesiapsiagaan. Program tersebut mencakup pemetaan risiko, simulasi evakuasi, penyediaan informasi kebencanaan, dan penguatan jalur komunikasi.\nPilih semua pernyataan yang tepat!",
    "o": [
      "BPBD dapat memberikan edukasi dan pendampingan terkait kesiapsiagaan bencana.",
      "Sekolah dapat menyelenggarakan simulasi evakuasi dan pendidikan kebencanaan bagi murid.",
      "Masyarakat hanya bertugas menerima bantuan dan tidak perlu terlibat dalam mitigasi.",
      "Pemerintah memiliki peran dalam menyusun kebijakan dan menyediakan infrastruktur yang aman.",
      "Dunia usaha dapat berkontribusi melalui dukungan logistik, pendanaan, dan program tanggung jawab sosial perusahaan."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Sebuah desa menjalankan program pengurangan sampah plastik, penanaman pohon, penghematan air, peningkatan akses pendidikan, serta pelatihan keterampilan kerja bagi masyarakat. Program tersebut merupakan bagian dari upaya mewujudkan pembangunan berkelanjutan karena memperhatikan aspek sosial, ekonomi, dan lingkungan.\nTentukan benar atau salah pernyataan berikut!",
    "o": [
      "Pengurangan sampah plastik dan penanaman pohon mendukung perlindungan lingkungan.",
      "Peningkatan akses pendidikan tidak berkaitan dengan pembangunan berkelanjutan karena hanya menyangkut kehidupan sekolah.",
      "Pembangunan berkelanjutan mempertimbangkan kebutuhan generasi sekarang tanpa mengabaikan kebutuhan generasi mendatang."
    ],
    "type": "tf"
  },
  {
    "t": "",
    "q": "Pemerintah desa secara bertahap memperkenalkan teknologi pertanian modern kepada petani. Program ini direncanakan melalui pelatihan, pendampingan, dan penyediaan alat pertanian. Setelah beberapa tahun, produktivitas meningkat dan pola kerja masyarakat mulai berubah.\nBerdasarkan ilustrasi tersebut, perubahan sosial budaya yang terjadi termasuk ....",
    "o": [
      "Perubahan revolusi, kecil, dan tidak direncanakan.",
      "Perubahan evolusi, besar, dan direncanakan.",
      "Perubahan revolusi, besar, dan tidak direncanakan.",
      "Perubahan evolusi, kecil, dan tidak direncanakan.",
      "Perubahan revolusi, kecil, dan direncanakan."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Perhatikan beberapa peristiwa berikut: (1) penemuan mesin pertanian baru yang mengubah pola kerja petani; (2) pertambahan jumlah penduduk yang mendorong perubahan kebutuhan permukiman; (3) bencana alam yang menyebabkan masyarakat berpindah tempat tinggal; (4) masuknya kebudayaan asing melalui interaksi perdagangan; dan (5) konflik antarkelompok yang mendorong perubahan struktur hubungan sosial.\nPilih semua pernyataan yang tepat mengenai faktor penyebab perubahan sosial budaya!",
    "o": [
      "Peristiwa 1 merupakan faktor internal karena berasal dari penemuan baru dalam masyarakat.",
      "Peristiwa 2 merupakan faktor eksternal karena jumlah penduduk dipengaruhi oleh lingkungan alam.",
      "Peristiwa 3 merupakan faktor eksternal karena berasal dari perubahan kondisi alam.",
      "Peristiwa 4 merupakan faktor eksternal karena berkaitan dengan pengaruh kebudayaan dari luar.",
      "Peristiwa 5 merupakan faktor eksternal karena konflik selalu berasal dari masyarakat lain."
    ],
    "type": "multi"
  },
  {
    "t": "",
    "q": "Sebuah kelompok masyarakat menolak penggunaan teknologi pertanian baru meskipun teknologi tersebut dapat meningkatkan hasil panen. Penolakan terjadi karena sebagian tokoh masyarakat menganggap cara bertani lama tidak boleh diubah. Mereka juga memiliki prasangka bahwa teknologi baru akan merusak kebiasaan yang diwariskan leluhur.\nFaktor yang paling tepat menjelaskan terhambatnya perubahan sosial dalam masyarakat tersebut adalah ....",
    "o": [
      "Tingginya tingkat pendidikan dan keterbukaan terhadap penemuan baru.",
      "Sikap tradisional yang kuat serta prasangka terhadap hal-hal baru.",
      "Meningkatnya interaksi dengan masyarakat lain.",
      "Adanya penemuan baru yang diterima secara luas.",
      "Terjadinya perubahan jumlah penduduk secara cepat."
    ],
    "type": "single"
  },
  {
    "t": "",
    "q": "Penggunaan layanan perdagangan digital mulai berkembang di sebuah desa. Masyarakat dapat menjual hasil pertanian melalui aplikasi, menerima pembayaran secara digital, dan menjangkau pembeli dari luar daerah. Namun, sebagian pedagang tradisional mengalami kesulitan menyesuaikan diri karena belum terbiasa menggunakan teknologi.\nTentukan benar atau salah pernyataan berikut!",
    "o": [
      "Perubahan tersebut menunjukkan pengaruh teknologi terhadap pola kegiatan ekonomi dan hubungan sosial masyarakat.",
      "Perubahan sosial budaya yang terjadi pasti merupakan perubahan revolusi karena menggunakan teknologi digital.",
      "Perbedaan kemampuan masyarakat dalam menggunakan teknologi dapat menyebabkan sebagian kelompok lebih lambat menyesuaikan diri terhadap perubahan."
    ],
    "type": "tf"
  }
];
const TKA_ANSWER_KEYS = [[2], [2], [0, 1, 3], [1], [0, 1, 0], [0, 1, 2, 4], [2], [1], [0, 1, 3], [1], [1], [2], [0, 2, 4], [0, 0, 1], [0, 1, 3, 4], [0, 1, 0], [1], [0, 2, 3], [1], [0, 1, 0]];
let questions = [...TKA_QUESTIONS];

const $ = id => document.getElementById(id);
const examView=$("examView"), teacherView=$("teacherView");
document.querySelectorAll(".navbtn").forEach(b=>b.addEventListener("click",()=>{
 document.querySelectorAll(".navbtn").forEach(x=>x.classList.toggle("active",x===b));
 examView.classList.toggle("hidden",b.dataset.view!=="exam");
 teacherView.classList.toggle("hidden",b.dataset.view!=="teacher");
}));
function renderQuestions(){
 const host=$("questionList"); host.innerHTML="";
 questions.forEach((q,i)=>{
  if(q.t){const h=document.createElement("h2");h.textContent=q.t;host.append(h);}
  const box=document.createElement("div");box.className="question";
  const h=document.createElement("h3");h.textContent=`${i+1}. ${q.q}`;box.append(h);
  if(q.type==="tf"){
   q.o.forEach((statement,j)=>{
    const wrap=document.createElement("div");wrap.className="tf-statement";
    const p=document.createElement("p");p.textContent=`${j+1}. ${statement}`;wrap.append(p);
    ["Benar","Salah"].forEach((label,k)=>{
     const lab=document.createElement("label");lab.className="option";
     const input=document.createElement("input");input.type="radio";input.name=`q${i+1}_s${j+1}`;input.value=String(k);
     lab.append(input,document.createTextNode(label));wrap.append(lab);
    });
    box.append(wrap);
   });
  } else q.o.forEach((opt,j)=>{
   const label=document.createElement("label");label.className="option";
   const input=document.createElement("input");input.type=q.type==="multi"?"checkbox":"radio";input.name=`q${i+1}`;input.value=String(j);
   label.append(input,document.createTextNode(opt));box.append(label);
  });
  host.append(box);
 });
}

renderQuestions();

let activeBankId = "ips_kelas_9_bab_1_2";
let activeBankTitle = "IPS Kelas IX — Bab 1 dan 2";
async function loadActiveBank(){
 try {
  const activeSnap = await getDoc(doc(db,"settings","activeExam"));
  if(activeSnap.exists() && activeSnap.data().bankId){
   activeBankId = activeSnap.data().bankId;
   const bankSnap = await getDoc(doc(db,"questionBanks",activeBankId));
   if(bankSnap.exists()){
    const data=bankSnap.data();
    if(Array.isArray(data.questions) && data.questions.length){
     questions=data.questions;
     activeBankTitle=data.title||"Ujian LTKA";
     renderQuestions();
     const hero=document.querySelector("#examView .hero p");
     if(hero) hero.textContent=activeBankTitle+" · LTKA — Lentera";
     const stats=document.querySelector("#examView .stats");
     if(stats) stats.innerHTML=`<span><b>${questions.length}</b> soal</span><span><b>${new Set(questions.map(q=>q.t).filter(Boolean)).size}</b> bab</span><span><b>${questions.length*5}</b> nilai maksimal</span>`;
    }
   }
  }
 } catch(err){ console.warn("Bank aktif belum dapat dimuat; memakai soal bawaan.",err); }
}
loadActiveBank();


$("studentForm").addEventListener("submit",async e=>{
 e.preventDefault();const msg=$("studentMessage");msg.className="message";msg.textContent="";
 const name=$("studentName").value.trim();
 if(name.length<2){msg.classList.add("error");msg.textContent="Masukkan nama lengkap.";return;}
 const answers={};
 for(let i=0;i<questions.length;i++){
  if(questions[i].type==="tf"){
   const chosen=questions[i].o.map((_,j)=>document.querySelector(`[name="q${i+1}_s${j+1}"]:checked`));
   if(chosen.some(x=>!x)){msg.classList.add("error");msg.textContent=`Nomor ${i+1}: semua pernyataan benar-salah harus dijawab.`;return;}
   answers[String(i+1)]=chosen.map(x=>Number(x.value));
  } else {
   const chosen=[...document.querySelectorAll(`[name="q${i+1}"]:checked`)].map(x=>Number(x.value));
   if(!chosen.length){msg.classList.add("error");msg.textContent=`Nomor ${i+1} belum dijawab.`;return;}
   answers[String(i+1)]=chosen;
  }
 }
 const submitButton=e.submitter;submitButton.disabled=true;submitButton.textContent="Mengirim...";
 try{
  await addDoc(collection(db,"submissions"),{
   studentName:name,examId:"ips_kelas_9_bab_1_2",answers,
   questionCount:questions.length,submittedAt:serverTimestamp(),status:"submitted"
  });
  msg.classList.add("ok");msg.textContent="Jawaban berhasil dikirim. Terima kasih!";
  $("studentForm").reset();window.scrollTo({top:0,behavior:"smooth"});
 }catch(err){console.error(err);msg.classList.add("error");msg.textContent="Jawaban belum terkirim. Periksa koneksi atau hubungi guru.";}
 finally{submitButton.disabled=false;submitButton.textContent="Kirim jawaban";}
});

$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const msg=$("loginMessage");msg.className="message";msg.textContent="";
 const pin=$("teacherPin").value;
 if(pin.length < 6){msg.classList.add("error");msg.textContent="Kata sandi/PIN minimal 6 karakter.";return;}
 try{await signInWithEmailAndPassword(auth,TEACHER_EMAIL,pin);$("teacherPin").value="";msg.textContent="";}
 catch(err){msg.classList.add("error");msg.textContent="Login gagal. Periksa PIN atau konfigurasi email guru.";}
});
onAuthStateChanged(auth,user=>{
 const logged=!!user;
 $("loginForm").classList.toggle("hidden",logged);
 $("dashboard").classList.toggle("hidden",!logged);
 // Editor bank soal harus ikut ditampilkan setelah akun guru terautentikasi.
 $("bankEditor").classList.toggle("hidden",!logged);
 if(logged){
  loadSubmissions();
  loadBankList().catch(err=>{
   console.error("Gagal memuat Bank Soal:",err);
   editorMessage("Panel editor terbuka, tetapi bank soal gagal dimuat. Periksa Firestore Rules dan koneksi.",true);
  });
 }
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
$("refreshBtn").addEventListener("click",loadSubmissions);
$("searchInput").addEventListener("input",()=>renderRows(window.ltkaRows||[]));

async function loadSubmissions(){
 const msg=$("dashboardMessage");msg.textContent="Memuat data...";
 try{
  const q=query(collection(db,"submissions"),orderBy("submittedAt","desc"));
  const snap=await getDocs(q);window.ltkaRows=snap.docs.map(d=>({id:d.id,...d.data()}));
  renderRows(window.ltkaRows);msg.textContent=`${window.ltkaRows.length} pengumpulan ditemukan.`;
 }catch(err){console.error(err);msg.textContent="Tidak dapat memuat rekap. Periksa Firestore Rules.";}
}
function renderRows(rows){
 const term=$("searchInput").value.toLowerCase();
 const body=$("submissionsBody");body.innerHTML="";
 rows.filter(r=>(r.studentName||"").toLowerCase().includes(term)).forEach(r=>{
  const tr=document.createElement("tr");
  const date=r.submittedAt?.toDate?r.submittedAt.toDate().toLocaleString("id-ID"):"Waktu belum tersedia";
  const name=document.createElement("td");name.dataset.label="Nama";name.textContent=r.studentName||"Tanpa nama";
  const time=document.createElement("td");time.dataset.label="Waktu kumpul";time.textContent=date;
  const action=document.createElement("td");action.dataset.label="Tindakan";
  const btn=document.createElement("button");btn.className="secondary";btn.textContent="Lihat jawaban";btn.addEventListener("click",()=>showDetail(r));
  const del=document.createElement("button");del.className="secondary danger";del.textContent="Hapus hasil";del.style.marginLeft="6px";
  del.addEventListener("click",async()=>{
   if(!confirm(`Hapus hasil ujian milik ${r.studentName||"peserta ini"}? Tindakan ini tidak dapat dibatalkan.`))return;
   try{
    await deleteDoc(doc(db,"submissions",r.id));
    window.ltkaRows=window.ltkaRows.filter(x=>x.id!==r.id);
    renderRows(window.ltkaRows);
    $("dashboardMessage").textContent="Hasil ujian berhasil dihapus.";
    $("detail").classList.add("hidden");
   }catch(err){console.error(err);$("dashboardMessage").textContent="Gagal menghapus hasil. Periksa Firestore Rules dan login guru.";}
  });
  action.append(btn,del);
  tr.append(name,time,action);body.append(tr);
 });
 if(!body.children.length)body.innerHTML='<tr><td colspan="3">Belum ada data peserta.</td></tr>';
}
function showDetail(r){
 const box=$("detail");box.classList.remove("hidden");box.innerHTML="";
 const title=document.createElement("h3");title.textContent=`Jawaban: ${r.studentName}`;box.append(title);
 for(let i=1;i<=questions.length;i++){
  const line=document.createElement("div");line.className="answerline";
  const ans=r.answers?.[String(i)]||[];
  let selected;
  if(questions[i-1].type==="tf") selected=questions[i-1].o.map((statement,j)=>`${j+1}. ${statement} — ${ans[j]===0?"Benar":ans[j]===1?"Salah":"Belum dijawab"}`).join(" | ");
  else selected=ans.map(n=>questions[i-1].o[n]).join("; ");
  line.textContent=`Nomor ${i}: ${selected||"Kosong"}`;box.append(line);
 }
 box.scrollIntoView({behavior:"smooth",block:"start"});
}


// ===== Bank Soal Editor (teacher only) =====
const editorHost = document.getElementById("bankEditor");
let selectedBankId = null;
let editingQuestionIndex = -1;
let bankCache = [];

function editorMessage(text, isError=false){
 const el=document.getElementById("editorMessage");
 if(el){el.textContent=text;el.className="message "+(isError?"error":"ok");}
}
function readQuestionForm(){
 const type=document.getElementById("qType").value;
 const options=document.getElementById("qOptions").value.split("\n").map(x=>x.trim()).filter(Boolean);
 const raw=document.getElementById("qCorrect").value.trim();
 let answers;
 if(type==="tf"){
  answers=raw.split(",").map(x=>x.trim().toUpperCase()).map(x=>x==="B"?0:x==="S"?1:NaN);
  if(options.length<1 || answers.length!==options.length || answers.some(x=>Number.isNaN(x)))
   throw new Error("Untuk benar-salah, masukkan kunci B atau S sesuai urutan pernyataan, misalnya B,S,B.");
 } else {
  answers=raw.split(",").map(x=>Number(x.trim())).filter(x=>Number.isInteger(x)&&x>=1&&x<=options.length).map(x=>x-1);
  if(type==="multi" && answers.length===0) throw new Error("Masukkan nomor pilihan benar, misalnya 1,3.");
  if(type!=="multi" && answers.length!==1) throw new Error("Masukkan tepat satu nomor pilihan benar.");
 }
 const q={t:document.getElementById("qChapter").value.trim(),q:document.getElementById("qPrompt").value.trim(),o:options,type};
 if(!q.q || options.length<(type==="tf"?1:2)) throw new Error("Isi pertanyaan dan pilihan/pernyataan.");
 return {question:q,key:answers};
}
function resetQuestionForm(){
 editingQuestionIndex=-1;
 ["qChapter","qPrompt","qOptions","qCorrect"].forEach(id=>document.getElementById(id).value="");
 document.getElementById("qType").value="single";
 document.getElementById("saveQuestionBtn").textContent="Tambah soal ke bank";
}
async function loadBankList(){
 // Membuat koleksi awal satu kali. Sesudah tersimpan, guru bebas mengedit setiap butir.
 const starterBankId="bank_tka_ips_ix_bab1_2";
 const starterRef=doc(db,"questionBanks",starterBankId);
 const starterSnap=await getDoc(starterRef);
 if(!starterSnap.exists() || ((starterSnap.data()?.questions||[]).length===0 && starterSnap.data()?.title==="TKA IPS Kelas IX — Bab 1 dan 2")){
  const chapter1="Bab 1 — Nenek Moyang Bangsa Indonesia dan Jalur Rempah Nusantara";
  const chapter2="Bab 2 — Mitigasi Bencana dan Perubahan Sosial Budaya";
  const packagedQuestions=TKA_QUESTIONS.map((q,i)=>({...q,t:i<10?chapter1:chapter2}));
  await setDoc(starterRef,{title:"TKA IPS Kelas IX — Bab 1 dan 2",subject:"IPS",grade:"IX",questions:packagedQuestions,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
  await setDoc(doc(db,"answerKeys",starterBankId),{answers:TKA_ANSWER_KEYS,updatedAt:serverTimestamp()});
 }

 const snap=await getDocs(query(collection(db,"questionBanks"),orderBy("updatedAt","desc")));
 bankCache=snap.docs.map(d=>({id:d.id,...d.data()}));
 const select=document.getElementById("bankSelect");
 select.innerHTML="";
 if(!bankCache.length){const empty=document.createElement("option");empty.value="";empty.textContent="Belum ada bank soal — buat bank baru";select.append(empty);}
 bankCache.forEach(b=>{const o=document.createElement("option");o.value=b.id;o.textContent=b.title||b.id;select.append(o);});
 if(selectedBankId && bankCache.some(b=>b.id===selectedBankId)) select.value=selectedBankId;
 else if(bankCache.some(b=>b.id==="bank_tka_ips_ix_bab1_2")) select.value="bank_tka_ips_ix_bab1_2";
 selectedBankId=select.value||null;
 await loadSelectedBank();
}
async function loadSelectedBank(){
 selectedBankId=document.getElementById("bankSelect").value||null;
 const list=document.getElementById("bankQuestionList");list.innerHTML="";
 if(!selectedBankId)return;
 const b=bankCache.find(x=>x.id===selectedBankId);
 document.getElementById("bankTitle").value=b?.title||"";
 const keysSnap=await getDoc(doc(db,"answerKeys",selectedBankId));
 const keys=keysSnap.exists()?keysSnap.data().answers||[]:[];
 (b?.questions||[]).forEach((q,i)=>{
  const card=document.createElement("div");card.className="bank-q-card";
  const heading=document.createElement("b");heading.textContent=`${i+1}. ${q.q}`;card.append(heading);
  const meta=document.createElement("p");meta.className="muted";meta.textContent=`${q.t||"Tanpa bab"} · ${q.type}`;card.append(meta);
  const actions=document.createElement("div");actions.className="bank-q-actions";
  const edit=document.createElement("button");edit.className="secondary";edit.textContent="Edit";edit.onclick=()=>{editingQuestionIndex=i;document.getElementById("qChapter").value=q.t||"";document.getElementById("qPrompt").value=q.q;document.getElementById("qOptions").value=q.o.join("\n");document.getElementById("qType").value=q.type;document.getElementById("qCorrect").value=q.type==="tf"?(keys[i]||[]).map(n=>n===0?"B":"S").join(","):(keys[i]||[]).map(n=>n+1).join(",");document.getElementById("saveQuestionBtn").textContent="Simpan perubahan soal";document.getElementById("qPrompt").scrollIntoView({behavior:"smooth",block:"center"});};
  const del=document.createElement("button");del.className="secondary danger";del.textContent="Hapus";del.onclick=async()=>{if(!confirm("Hapus soal ini?"))return;const qs=[...b.questions];const ak=[...keys];qs.splice(i,1);ak.splice(i,1);await setDoc(doc(db,"questionBanks",selectedBankId),{...b,questions:qs,updatedAt:serverTimestamp()});await setDoc(doc(db,"answerKeys",selectedBankId),{answers:ak,updatedAt:serverTimestamp()});await loadBankList();editorMessage("Soal dihapus.");};
  actions.append(edit,del);card.append(actions);list.append(card);
 });
 document.getElementById("bankQuestionCount").textContent=`${b?.questions?.length||0} soal`;
}
document.getElementById("bankSelect")?.addEventListener("change",loadSelectedBank);
document.getElementById("createBankBtn")?.addEventListener("click",async()=>{
 const title=prompt("Nama bank soal, misalnya IPS Kelas IX — Bab 1 dan 2");if(!title?.trim())return;
 const id="bank_"+Date.now();
 await setDoc(doc(db,"questionBanks",id),{title:title.trim(),subject:"IPS",grade:"IX",questions:[],createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
 await setDoc(doc(db,"answerKeys",id),{answers:[]});
 selectedBankId=id;await loadBankList();editorMessage("Bank soal dibuat. Tambahkan pertanyaan pertama.");
});
document.getElementById("saveBankTitleBtn")?.addEventListener("click",async()=>{
 if(!selectedBankId)return;
 const b=bankCache.find(x=>x.id===selectedBankId);
 await setDoc(doc(db,"questionBanks",selectedBankId),{...b,title:document.getElementById("bankTitle").value.trim(),updatedAt:serverTimestamp()});
 await loadBankList();editorMessage("Nama bank diperbarui.");
});
document.getElementById("saveQuestionBtn")?.addEventListener("click",async()=>{
 try{
  if(!selectedBankId)throw new Error("Buat atau pilih bank soal terlebih dahulu.");
  const {question,key}=readQuestionForm();
  const b=bankCache.find(x=>x.id===selectedBankId);
  const keysSnap=await getDoc(doc(db,"answerKeys",selectedBankId));
  const keys=keysSnap.exists()?[...(keysSnap.data().answers||[])]:[];
  const qs=[...(b.questions||[])];
  if(editingQuestionIndex>=0){qs[editingQuestionIndex]=question;keys[editingQuestionIndex]=key;}
  else {qs.push(question);keys.push(key);}
  await setDoc(doc(db,"questionBanks",selectedBankId),{...b,questions:qs,updatedAt:serverTimestamp()});
  await setDoc(doc(db,"answerKeys",selectedBankId),{answers:keys,updatedAt:serverTimestamp()});
  resetQuestionForm();await loadBankList();editorMessage("Soal dan kunci tersimpan terpisah.");
 }catch(err){editorMessage(err.message||"Gagal menyimpan soal.",true);}
});
document.getElementById("activateBankBtn")?.addEventListener("click",async()=>{
 if(!selectedBankId)return;
 const b=bankCache.find(x=>x.id===selectedBankId);
 if(!b?.questions?.length){editorMessage("Bank belum memiliki soal.",true);return;}
 await setDoc(doc(db,"settings","activeExam"),{bankId:selectedBankId,title:b.title,activatedAt:serverTimestamp()});
 activeBankId=selectedBankId;activeBankTitle=b.title;questions=b.questions;renderQuestions();
 editorMessage("Bank soal ini sekarang menjadi ujian aktif untuk siswa.");
});
document.getElementById("refreshBanksBtn")?.addEventListener("click",()=>loadBankList().then(()=>editorMessage("Daftar bank diperbarui.")));

document.getElementById("cancelQuestionBtn")?.addEventListener("click",resetQuestionForm);
