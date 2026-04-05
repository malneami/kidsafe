/**
 * وسائط تعليمية لكل موضوع.
 * — youtubeId: معرف فيديو يوتيوب للتضمين (youtube-nocookie). اتركه فارغًا إن لم يتوفر فيديو معتمد.
 * — searchQuery: عبارة بحث لعرض فيديوهات توعوية إضافية (يفتح يوتيوب في تبويب جديد).
 * — videoCaption: تعليق تحت المشغّل (مصدر المحتوى، تحذيرات).
 */
export const topicMedia = {
  newborn: {
    youtubeId: "",
    searchQuery: "نوم الرضيع آمن على الظهر توصيات طبية",
    videoCaption: "",
  },
  infant: {
    youtubeId: "",
    searchQuery: "أمان المنزل للرضيع زحف تطعيم",
    videoCaption: "",
  },
  toddler: {
    youtubeId: "",
    searchQuery: "سلامة الطفل الصغير السلالم سموم منزل",
    videoCaption: "",
  },
  preschool: {
    youtubeId: "",
    searchQuery: "سلامة ما قبل المدرسة حريق خوذة دراجة",
    videoCaption: "",
  },
  schoolage: {
    youtubeId: "",
    searchQuery: "إنترنت آمن أطفال خوذة رياضة",
    videoCaption: "",
  },
  falls: {
    youtubeId: "",
    searchQuery: "منع سقوط الأطفال تثبيت أثاث Anchor It CPSC",
    videoCaption: "",
  },
  choking: {
    youtubeId: "",
    searchQuery: "إسعافات الاختناق طفل دورة معتمدة هايم ليخ",
    videoCaption: "",
  },
  burns: {
    youtubeId: "",
    searchQuery: "حروق الأطفال سخان ماء إسعاف أولي",
    videoCaption: "",
  },
  drowning: {
    youtubeId: "",
    searchQuery: "منع غرق الأطفال مسبح إشراف ماء",
    videoCaption: "",
  },
  car: {
    youtubeId: "",
    searchQuery: "تركيب مقعد سيارة أطفال NHTSA",
    videoCaption: "",
  },
  vaccines: {
    youtubeId: "",
    searchQuery: "جدول تطعيم الأطفال لقاحات",
    videoCaption: "",
  },
};

export function youtubeSearchUrl(query) {
  return (
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(query)
  );
}

export function youtubeEmbedUrl(id) {
  if (!id) return "";
  return (
    "https://www.youtube-nocookie.com/embed/" +
    id +
    "?rel=0&modestbranding=1"
  );
}
