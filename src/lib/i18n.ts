import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ar: {
        translation: {
          "dashboard": "لوحة التحكم",
          "studio": "الاستوديو",
          "characters": "معمل الشخصيات",
          "library": "المكتبة",
          "settings": "الإعدادات",
          "logout": "تسجيل الخروج",
          "save": "حفظ",
          "export": "تصدير",
          "new_project": "مشروع جديد",
          "saving": "جاري الحفظ...",
          "saved": "تم الحفظ بنجاح"
        }
      },
      en: {
        translation: {
          "dashboard": "Dashboard",
          "studio": "Studio",
          "characters": "Characters Lab",
          "library": "Library",
          "settings": "Settings",
          "logout": "Logout",
          "save": "Save",
          "export": "Export",
          "new_project": "New Project",
          "saving": "Saving...",
          "saved": "Saved successfully"
        }
      }
    },
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
