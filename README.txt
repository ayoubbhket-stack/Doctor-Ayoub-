موقع د. أيوب - قبل النشر
========================
1) افتح js/config.js واملأ: الهاتف، واتساب، العنوان، المواعيد، المؤهلات، رابط الخريطة.
2) بدّل الصور داخل فولدر images بنفس الأسماء بالضبط:
   doctor-hero.webp   صورة الدكتور مفرّغة (خلفية شفافة)
   doctor-about.webp  صورة الدكتور بالطول
   reception.webp / waiting.webp / exam-room.webp / exam-patient.webp / equipment.webp   صور العيادة
   clinic-front.webp  واجهة العيادة
   lens.webp   صورة كارت الليزك
   بعد وضع الصور الحقيقية: showDemoPhotoNote: false في config.js
3) ارفع كل الملفات والفولدرات كما هي. الصفحة الرئيسية: index.html
4) أكواد GTM / Meta Pixel / Snapchat توضع في index.html مكان التعليق المخصص داخل head.
   الأحداث الجاهزة: lead و whatsapp_click و call_click

استقبال الحجوزات:
- bookingEndpoint فارغ: الطلب يتحول لرسالة واتساب جاهزة، والمريض يضغط إرسال بنفسه.
- bookingEndpoint فيه رابط (Formspree أو API): الطلب يوصل مباشرة، ورسالة النجاح تظهر فقط لو السيرفر أكد الاستلام.

النصوص: العربي داخل index.html، والإنجليزي داخل js/i18n.js.
الصور المؤقتة من Unsplash.
