// All facts come from veon/client.json (company.*, facts C-001…C-004, socials with status confirmed).
// Nothing here is invented: no prices of lessons, no reviews, no extra addresses.

export interface Phone { tel: string; display: string; purpose: string; }

export const phones = {
  zapys: { tel: "+380673460872", display: "+38 (067) 346 08 72", purpose: "Запис дитини на заняття" },
  merezha: { tel: "+380675220691", display: "+38 (067) 522 06 91", purpose: "Загальний номер мережі" },
  franshyza: { tel: "+380673769623", display: "+38 (067) 376 96 23", purpose: "Франчайзинг" },
  vynnyky: { tel: "+380678021460", display: "+38 (067) 802 14 60", purpose: "Садочок у Винниках" },
} satisfies Record<string, Phone>;

export const address = {
  name: "Садочок «Мудрик»",
  line: "вул. Івана Франка, 110, м. Винники, Львівська обл.",
  street: "вул. Івана Франка, 110",
  city: "Винники",
  region: "Львівська обл.",
};

export const socials = [
  { name: "Instagram", handle: "mudryk_official", href: "https://www.instagram.com/mudryk_official/" },
  { name: "Facebook", handle: "сторінка мережі", href: "https://www.facebook.com/profile.php?id=100066954161497" },
];
export const youtubeFranchise = { name: "YouTube", handle: "@womanfranch", href: "https://www.youtube.com/@womanfranch" };

export type FormatKey = "tsentr" | "smart" | "sadochok" | "shkola";

export interface Format {
  key: FormatKey;
  id: string;
  name: string;
  short: string;
  door: string;
  tile: string;
  age: string;
  trial: string;
}

export const formats: Format[] = [
  { key: "tsentr", tile: "1–6 років", id: "marshrut-tsentr", name: "Центр розвитку «Мудрик»", short: "Центр розвитку", door: "Центр розвитку", age: "1–6 років", trial: "Пробне заняття безкоштовне" },
  { key: "smart", tile: "1–6 років", id: "marshrut-smart", name: "Центр I’m Smart за кордоном", short: "I’m Smart", door: "I’m Smart за кордоном", age: "1–6 років, Польща і Болгарія", trial: "Пробне заняття безкоштовне" },
  { key: "sadochok", tile: "Пробний день", id: "marshrut-sadochok", name: "Садочок повного дня", short: "Садочок", door: "Садочок повного дня", age: "Навчання на основі нейропедагогіки", trial: "Пробний день" },
  { key: "shkola", tile: "Пробний день", id: "marshrut-shkola", name: "Початкова школа", short: "Школа", door: "Початкова школа", age: "Наступний крок після садочка", trial: "Пробний день" },
];

export const napriamy = [
  "Мама+Я", "Baby Club", "Курс «Мудрики»", "ПДШ, підготовка до школи", "Творча студія",
  "Англійська мова", "«Канікули з Мудриком»", "Репетиторство", "Психолог і логопед",
];

export const sadochokProgram = ["Мовлення", "Логіка", "Творчість", "Рання математика", "Пізнання природи"];

// Franchise conditions as published on the client's franchise page (checked 14.12.2026).
export const franchiseRows = [
  { label: "Приміщення", values: ["70–100 м²", "70–100 м²", "від 100 м², мінімум 2 групи", "від 300 м², мінімум 2 класи"] },
  { label: "Інвестиції", values: ["від 250 тис. грн", "від 15 тис. євро", "від 1 млн грн", "від 1 млн грн"] },
  { label: "Паушальний внесок", values: ["180 000 грн", "€8 200", "$10 000", "$12 000"] },
  { label: "Роялті", values: ["4% від доходу щомісяця", "4%", "5%", "5%"] },
  { label: "Окупність", values: ["1–1,5 року (у середньому)", "1–1,5 року", "до 2 років", "до 2 років"] },
];

export const regions = [
  "Волинська", "Дніпропетровська", "Житомирська", "Закарпатська", "Запорізька", "Івано-Франківська",
  "Київська", "Кіровоградська", "Львівська", "Одеська", "Полтавська", "Рівненська",
  "Тернопільська", "Хмельницька", "Черкаська", "Чернівецька",
];

export const countries = [
  { name: "Польща", locative: "Польщі" },
  { name: "Болгарія", locative: "Болгарії" },
];

export const nav = [
  { href: "#marshrut", label: "Заклади" },
  { href: "#de-my", label: "Де ми є" },
  { href: "#probne", label: "Пробне заняття" },
  { href: "#franshyza", label: "Франшиза" },
  { href: "#kontakty", label: "Контакти" },
];

export const futurePages = ["Про мережу", "Новини", "Гайди для батьків", "Вакансії", "Політика конфіденційності", "Публічна оферта"];

export const SOON = "Розділ у розробці";
