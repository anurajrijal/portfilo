// Interface text in English and Nepali. The apps themselves stay in English.
const TEXT = {
  en: {
    file: 'File', edit: 'Edit', language: 'Language', info: 'Info',
    cv: 'Download CV', projects: 'Projects', contact: 'Contact', closeAll: 'Close all windows',
    theme: { blue: 'Blue theme', green: 'Green theme', amber: 'Amber theme' },
    effects: 'Screen effects', resetNet: 'Reset network builder', resetAsk: 'Delete the network you built?',
    about: 'About me', certs: 'Cisco certifications', help: 'How to use this site',
    refresh: 'Refresh', saver: 'Start screensaver',
    wall: { default: 'Plain wallpaper', grid: 'Grid wallpaper', stars: 'Stars wallpaper', sunset: 'Sunset wallpaper' },
    time: 'Local time: ', logout: 'Log Out',
    target: 'TARGET EXAM', date: 'EXAM DATE', countdown: 'COUNTDOWN',
    daysLeft: (d) => d + ' days left', today: 'Exam day', passed: 'Exam date passed',
  },
  ne: {
    file: 'फाइल', edit: 'सम्पादन', language: 'भाषा', info: 'जानकारी',
    cv: 'CV डाउनलोड गर्नुहोस्', projects: 'परियोजनाहरू', contact: 'सम्पर्क', closeAll: 'सबै विन्डो बन्द गर्नुहोस्',
    theme: { blue: 'निलो थिम', green: 'हरियो थिम', amber: 'पहेँलो थिम' },
    effects: 'स्क्रिन इफेक्ट', resetNet: 'नेटवर्क बिल्डर रिसेट गर्नुहोस्', resetAsk: 'तपाईंले बनाएको नेटवर्क मेटाउने?',
    about: 'मेरो बारेमा', certs: 'Cisco प्रमाणपत्रहरू', help: 'यो साइट कसरी चलाउने',
    refresh: 'रिफ्रेस', saver: 'स्क्रिनसेभर सुरु गर्नुहोस्',
    wall: { default: 'सादा वालपेपर', grid: 'ग्रिड वालपेपर', stars: 'तारा वालपेपर', sunset: 'सूर्यास्त वालपेपर' },
    time: 'स्थानीय समय: ', logout: 'बाहिरिनुहोस्',
    target: 'लक्ष्य परीक्षा', date: 'परीक्षा मिति', countdown: 'बाँकी समय',
    daysLeft: (d) => d + ' दिन बाँकी', today: 'आज परीक्षा', passed: 'परीक्षा मिति बितिसक्यो',
  },
};

// Window headings in Nepali, by file id. Anything missing keeps its English title.
export const TITLES_NE = {
  about: 'मेरो बारेमा', projects: 'परियोजना र ल्याबहरू', ccna: 'CCNA अभ्यास एप', builder: 'नेटवर्क बिल्डर',
  netfolder: 'नेटवर्क उपकरण', map: 'ल्याब टोपोलोजी', cisco: 'Cisco प्रमाणपत्रहरू', sim: 'नेटवर्क सिमुलेटर',
  weather: 'मौसम', load: 'लोडआउट', term: 'IOS टर्मिनल', subnet: 'सबनेट क्यालकुलेटर',
  skills: 'CCNA सीपहरू', cert: 'प्रमाणपत्र रोडम्याप', contact: 'सम्पर्क', help: 'यो साइट कसरी चलाउने',
  notepad: 'नोटप्याड', snake: 'सर्प खेल', gallery: 'फोटो ग्यालरी', videos: 'भिडियोहरू', bin: 'रिसाइकल बिन',
  study: 'अध्ययन', quiz: 'सबनेटिङ क्विज', cards: 'फ्ल्यासकार्ड र पोर्ट क्विज', games: 'खेलहरू', extras: 'अन्य',
};

export default TEXT;
