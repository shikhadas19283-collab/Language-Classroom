export const INSTITUTE = {
  name: 'Language Classroom',
  addressLine:
    "'Hira Manzil', 709, East Medda, Brahmanbaria-3400, Bangladesh",
  plusCode: 'X4M6+CRH, Brahmanbaria',
  phone1: '01711-111906',
  phone2: '01818-184162',
  email: 'supan.irscb@gmail.com',
  facebook: 'https://www.facebook.com/',
  youtube: 'https://www.youtube.com/@EnglishPioneerLanguageClassroom',
  youtubeLabel: 'English Pioneer: Language Classroom',
  whatsappNumber: '+8801711111906',
  lat: 23.9835,
  lng: 91.1121,
};

export function phoneToDial(phone: string): string {
  // Local BD format 0XXXXXXXXX -> international +880XXXXXXXXX
  if (phone.startsWith('0')) return '+880' + phone.slice(1);
  return '+' + phone;
}
