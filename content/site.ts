import type { Discipline, News, Project } from "@/types/site";

export const SITE_URL = "https://ezrarahmaditya.vercel.app";

export const profile = {
  name: "Ezra Rahmaditya",
  email: "ezrarahmadityaa@gmail.com",
  linkedin: "https://www.linkedin.com/in/ezra-rahmaditya-16671a328/",
  resume: "/gmi/Ezra-Rahmaditya.pdf",
};

const icon = (n: string) => `/ico/social/${n}.svg`;
export const socials = [
  { name: "GitHub", url: "https://github.com/ejerai", icon: icon("github") },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/ezra-rahmaditya-16671a328/", icon: icon("linkedin") },
  { name: "Instagram", url: "https://www.instagram.com/ejeraaiii", icon: icon("instagram") },
];

export const about = {
  image: "/gmi/ezra-rahmaditya-portofolio.webp",
  alt: "Ezra Rahmaditya",
  caption: "Student of Informatics Engineering at Budi Luhur University",
  title: "Hi, I'm Ezra",
  text: "Mahasiswa Teknik Informatika berfokus pada pembelajaran dan pendewasaan diri. Portofolio ini menampilkan proyek dan kontribusi saya sebagai anak perkuliahan di dunia teknologi.",
  quote: "", 
  cite: "Depok",
};

export const stack = [
  { name: "HTML", icon: "/ico/stack/html5.svg" },
  { name: "CSS", icon: "/ico/stack/css3.svg" },
  { name: "JavaScript", icon: "/ico/stack/javascript.svg" },
  { name: "PHP", icon: "/ico/stack/php.svg" },
  { name: "Laravel", icon: "/ico/stack/laravel.svg"},
  { name: "MySQL", icon: "/ico/stack/mysql.svg" },
  { name: "React", icon: "/ico/stack/react.svg" },
  { name: "Next.js", icon: "/ico/stack/nextjs.svg" },
  { name: "TypeScript", icon: "/ico/stack/typescript.svg" },
  { name: "Android", icon: "/ico/stack/android.svg" },
  { name: ".NET", icon: "/ico/stack/dotnet.svg" },
  { name: "C#", icon: "/ico/stack/csharp.svg" },
  { name: "PostgreSQL", icon: "/ico/stack/postgresql.svg" },
  { name: "Java", icon: "/ico/stack/java.svg" },
  { name: "Astro", icon: "/ico/stack/astro.svg" },
  { name: "Python", icon: "/ico/stack/python.svg" },
  { name: "Google Colab", icon: "/ico/stack/googlecolab.svg" },
];

export const projects: Project[] = [
  { n: "Teduh", t: ["Web", "TypeScript", "PostgreSQL", "Neon"], c: ["Frontend", "Backend"], d: "Dashboard manajemen data penghuni Panti Kemah Beth Shalom dengan database Neon.", y: "DEC 2026", u: "https://kemahbeth.vercel.app", i: "/gmi/thumb/teduh.webp" },
  { n: "Karhutla EWS", t: ["Web", "Astro", "Python", "JavaScript"], c: ["AI/ML", "Frontend"], d: "Sistem peringatan dini kebakaran hutan dan lahan dengan data satelit NASA FIRMS.", y: "SEPT 2026", u: "https://www.karhutla.site", i: "/gmi/thumb/karhutla.webp" },
  { n: "FOS", t: ["Desktop", "C#", ".NET", "PDF Sharp"], c: [], d: "Utilitas Windows untuk kompres dan konversi file lewat radial menu Alt+klik.", y: "DEC 2026", u: "https://github.com/ejerai/fos", i: "/gmi/thumb/fos.webp" },
  { n: "StrukIn", t: ["Web", "React", "JavaScript", "Supabase"], c: ["AI/ML", "Frontend", "Backend"], d: "Pencatat keuangan pribadi dengan integrasi Google Gemini AI.", y: "MEI 2026", u: "https://struk-in-app.vercel.app", i: "/gmi/thumb/strukin.webp" },
  { n: "Bansos Insight", t: ["Web", "tweet-harvest", "Python", "Streamlit", "Google Colab"], c: ["AI/ML"], d: "Dashboard analitik sentimen media sosial X tentang bansos.", y: "JUNE 2026", u: "https://github.com/ejerai/project-uas-atms", i: "/gmi/thumb/machine-learning.webp" },
  { n: "Alle Laundry", t: ["Web", "PHP", "MySQL", "Midtrans"], c: ["Frontend", "Backend"], d: "Sistem laundry dengan panel admin dan pelanggan serta pembayaran Midtrans.", y: "MAY 2026", u: "http://alle-laundry.gt.tc", i: "/gmi/thumb/laundry.webp" },
  { n: "GudangS", t: ["Web", "PHP", "MySQL", "Laravel"], c: ["Frontend", "Backend"], d: "Gudang Smart adalah aplikasi web manajemen inventaris dan mutasi stok.", y: "OCT 2026", u: "https://github.com/ejerai/gudang", i: "/gmi/thumb/gudang.webp" },
  { n: "FutClub", t: ["Android", "Java", "PHP", "MySQL"], c: ["Android", "Backend"], d: "Aplikasi komunitas olahraga Android dengan backend REST API PHP.", y: "JUNE 2026", u: "https://github.com/ejerai/FutClub", i: "/gmi/thumb/futclub.webp" },
  { n: "Preloved Kampus", t: ["Web", "HTML", "CSS", "JavaScript"], c: ["Frontend"], d: "Tempat mahasiswa Universitas Budi Luhur mencari dan menawar barang bekas.", y: "NOV 2025", u: "https://www.ublpreloved.web.id", i: "/gmi/thumb/UBL-Preloved-Ezra-Rahmaditya.webp" },
];

export const disciplines: Discipline[] = [
  { title: "AI/ML", text: "Mengolah data menjadi insight dan menghadirkan fitur AI dalam web.", cat: "AI/ML" },
  { title: "FRONTEND WEB", text: "Membangun tampilan web yang responsif dan nyaman digunakan.", cat: "Frontend" },
  { title: "BACKEND", text: "Integrasi database menggunakan PHP, Laravel, Supabase, dan Neon", cat: "Backend" },
  { title: "UI/UX DESIGN", text: "Merancang tampilan yang sederhana, jelas, dan mudah digunakan.", cat: "" },
  { title: "ANDROID", text: "Aplikasi Android dengan Java dan REST API.", cat: "Android" },
];

export const news: News[] = [
  { t: "Building FOS!", d: "Still building FOS, a Windows app that adds a radial menu to File Explorer. Still building it, and the progress is on my repo.", c: "DEC 2026", i: "/gmi/news/8.webp" },
  { t: "Volunteer DevFest Jakarta 2026", d: "Diterima sebagai volunteer di tim Google Developer Group Jakarta. Saya bertugas di registrasi memakai aplikasi internal buatan tim, dan sempat ngobrol dengan software engineer dari perusahaan besar. Senang sekali bisa jadi bagian dari tim ini dan menantikan event berikutnya.", c: "NOV 2026", i: "/gmi/news/7.webp" },
  { t: "Being Part of Event", d: "Ikut sebagai volunteer eksternal di acara @mainboxing_sportshow, merangkap MC dan talent tinju. Di sini saya belajar problem solving di lapangan dan berkomunikasi dengan tim serta peserta lain.", c: "NOV 2026", i: "/gmi/news/6.webp" },
  { t: "Bootcamp Data Mining", d: "Belajar K-Means clustering, preprocessing, SHAP, F1 score, IndoBERT, XGBoost, dan LightGBM, dari persiapan data sampai pemodelan. Ilmunya kami pakai untuk persiapan Gemastik, dan tim memilih membuat prediksi kebakaran hutan yang kini jadi proyek Karhutla EWS.", c: "AUGUST 2026", i: "/gmi/news/4.webp" },
  { t: "Workshop AI Engineer - BlockDev", d: "Di akhir workshop, saya dan tim membuat StrukIn, aplikasi pencatat keuangan yang memakai API key AI. Saya ambil peran back-end dan membangun database Supabase lewat SQL. Dari sini saya paham alur data dari database sampai ke aplikasi.", c: "MEI 2026", i: "/gmi/news/2.webp" },
  { t: "UBL Volunteer", d: "Bergabung di komunitas kampus yang menjadi wadah relawan Universitas Budi Luhur. Di program kerja terakhir, saya dipercaya sebagai tournament coordinator sekaligus operator di acara seminar.", c: "APRIL 2026", i: "/gmi/news/5.webp" },
  { t: "DevFest Jakarta 2025", d: "Pertama kali ikut event Google Developer Group Jakarta sebagai peserta. Yang paling berkesan adalah ngobrol langsung dengan orang yang sudah bekerja dan mahasiswa lain, dan saya pulang membawa banyak sudut pandang baru soal dunia kerja di bidang teknologi.", c: "NOV 2025", i: "/gmi/news/3.webp" },
  { t: "Preloved Kampus", d: "Saya kenal web pertama kali lewat Blogger. Dari situ saya coba bikin tempat jual-beli barang bekas untuk mahasiswa, mulai dari template Blogger lalu saya desain ulang dengan HTML, CSS, dan JavaScript. Idenya sederhana: barang di lemari bisa laku dan COD di kampus jadi lebih fleksibel.", c: "NOV 2025", i: "/gmi/news/1.webp" },
];
