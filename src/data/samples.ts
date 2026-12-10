import type { Locale } from "@/i18n/routing";

export type Level = "beginner" | "elementary" | "intermediate";

export type SampleSentence = { en: string } & Record<Locale, string>;

export type SampleText = {
  id: string;
  level: Level;
  title: { en: string } & Record<Locale, string>;
  sentences: SampleSentence[];
};

export const SAMPLE_TEXTS: SampleText[] = [
  {
    id: "morning",
    level: "beginner",
    title: { en: "My Morning", kk: "Менің таңым", ru: "Моё утро" },
    sentences: [
      {
        en: "I usually wake up at seven o'clock.",
        kk: "Мен әдетте сағат жетіде оянамын.",
        ru: "Я обычно просыпаюсь в семь часов.",
      },
      {
        en: "First, I open the window and drink a glass of water.",
        kk: "Алдымен терезені ашып, бір стақан су ішемін.",
        ru: "Сначала я открываю окно и выпиваю стакан воды.",
      },
      {
        en: "Then I take a quick shower.",
        kk: "Содан кейін тез душ қабылдаймын.",
        ru: "Потом я быстро принимаю душ.",
      },
      {
        en: "For breakfast, I have eggs, bread, and a cup of tea.",
        kk: "Таңғы асқа жұмыртқа, нан және бір кесе шай ішемін.",
        ru: "На завтрак я ем яйца, хлеб и пью чашку чая.",
      },
      {
        en: "While I eat, I listen to an English podcast.",
        kk: "Тамақ ішіп отырып, ағылшынша подкаст тыңдаймын.",
        ru: "Пока я ем, я слушаю подкаст на английском.",
      },
      {
        en: "At eight thirty, I leave the house.",
        kk: "Сағат сегіз жарымда үйден шығамын.",
        ru: "В половине девятого я выхожу из дома.",
      },
      {
        en: "The bus is often full, so I stand and read my notes.",
        kk: "Автобус жиі толы болады, сондықтан тұрып, жазбаларымды оқимын.",
        ru: "Автобус часто переполнен, поэтому я стою и читаю свои записи.",
      },
      {
        en: "A calm morning helps me have a good day.",
        kk: "Тыныш таң маған күнді жақсы өткізуге көмектеседі.",
        ru: "Спокойное утро помогает мне хорошо провести день.",
      },
    ],
  },
  {
    id: "coffee",
    level: "beginner",
    title: { en: "At the Coffee Shop", kk: "Кофеханада", ru: "В кофейне" },
    sentences: [
      {
        en: "Hi! Can I get a large coffee with milk, please?",
        kk: "Сәлеметсіз бе! Маған сүт қосылған үлкен кофе беріңізші.",
        ru: "Здравствуйте! Можно мне большой кофе с молоком, пожалуйста?",
      },
      {
        en: "Sure. Would you like anything to eat?",
        kk: "Әрине. Жейтін бірдеңе алғыңыз келе ме?",
        ru: "Конечно. Хотите что-нибудь поесть?",
      },
      {
        en: "Yes, I'll have one of those chocolate cookies.",
        kk: "Иә, анау шоколадты печеньенің біреуін алайын.",
        ru: "Да, я возьму одно из тех шоколадных печений.",
      },
      {
        en: "Is that for here or to go?",
        kk: "Осында ішесіз бе, әлде өзіңізбен бірге аласыз ба?",
        ru: "Вы здесь или с собой?",
      },
      {
        en: "For here, please. I want to sit by the window.",
        kk: "Осында, рақмет. Терезенің жанына отырғым келеді.",
        ru: "Здесь, пожалуйста. Я хочу сесть у окна.",
      },
      {
        en: "That's six dollars and fifty cents.",
        kk: "Барлығы алты доллар елу цент.",
        ru: "С вас шесть долларов пятьдесят центов.",
      },
      {
        en: "Can I pay by card?",
        kk: "Картамен төлесем бола ма?",
        ru: "Можно оплатить картой?",
      },
      {
        en: "Of course. Your coffee will be ready in two minutes.",
        kk: "Әрине. Кофеңіз екі минуттан кейін дайын болады.",
        ru: "Конечно. Ваш кофе будет готов через две минуты.",
      },
    ],
  },
  {
    id: "mountains",
    level: "elementary",
    title: {
      en: "A Weekend in the Mountains",
      kk: "Таудағы демалыс",
      ru: "Выходные в горах",
    },
    sentences: [
      {
        en: "Last weekend, my friends and I went to the mountains.",
        kk: "Өткен демалыста достарым екеуміз тауға бардық.",
        ru: "В прошлые выходные мы с друзьями ездили в горы.",
      },
      {
        en: "We left the city early in the morning to avoid traffic.",
        kk: "Кептелістен құтылу үшін қаладан таңертең ерте шықтық.",
        ru: "Мы выехали из города рано утром, чтобы избежать пробок.",
      },
      {
        en: "The air was fresh and cold, and the sky was perfectly clear.",
        kk: "Ауа таза әрі салқын болды, ал аспан мүлдем ашық еді.",
        ru: "Воздух был свежим и холодным, а небо — совершенно ясным.",
      },
      {
        en: "We walked for three hours until we reached a beautiful lake.",
        kk: "Әдемі көлге жеткенше үш сағат жаяу жүрдік.",
        ru: "Мы шли три часа, пока не дошли до красивого озера.",
      },
      {
        en: "The water was so blue that it looked like a painting.",
        kk: "Судың көктігі сондай, ол суретке ұқсап тұрды.",
        ru: "Вода была такой голубой, что казалась картиной.",
      },
      {
        en: "We had a picnic and took a lot of photos.",
        kk: "Біз пикник жасап, көп сурет түсірдік.",
        ru: "Мы устроили пикник и сделали много фотографий.",
      },
      {
        en: "On the way back, it started to rain, but nobody complained.",
        kk: "Қайтар жолда жаңбыр жауа бастады, бірақ ешкім шағымданған жоқ.",
        ru: "На обратном пути пошёл дождь, но никто не жаловался.",
      },
      {
        en: "It was tiring, but it was the best day of the month.",
        kk: "Шаршатты, бірақ бұл айдың ең жақсы күні болды.",
        ru: "Было утомительно, но это был лучший день месяца.",
      },
    ],
  },
  {
    id: "language",
    level: "elementary",
    title: {
      en: "Learning a New Language",
      kk: "Жаңа тіл үйрену",
      ru: "Изучение нового языка",
    },
    sentences: [
      {
        en: "Learning a language is a lot like learning to swim.",
        kk: "Тіл үйрену жүзуді үйренуге қатты ұқсайды.",
        ru: "Изучение языка очень похоже на обучение плаванию.",
      },
      {
        en: "You can read about it for years, but you only improve in the water.",
        kk: "Ол туралы жылдар бойы оқуға болады, бірақ тек суда ғана жетілесіз.",
        ru: "Можно годами читать об этом, но совершенствуешься только в воде.",
      },
      {
        en: "Every day, I spend at least thirty minutes listening and repeating.",
        kk: "Күн сайын кемінде отыз минут тыңдап, қайталаймын.",
        ru: "Каждый день я трачу не меньше тридцати минут на то, чтобы слушать и повторять.",
      },
      {
        en: "At first, I didn't understand native speakers at all.",
        kk: "Басында мен ана тілінде сөйлейтіндерді мүлдем түсінбедім.",
        ru: "Сначала я совсем не понимал носителей языка.",
      },
      {
        en: "They spoke too fast, and the words seemed to melt together.",
        kk: "Олар тым жылдам сөйледі, сөздер бір-біріне қосылып кеткендей көрінді.",
        ru: "Они говорили слишком быстро, и слова будто сливались.",
      },
      {
        en: "After a few months, I started to catch more and more phrases.",
        kk: "Бірнеше айдан кейін мен көбірек тіркестерді ести бастадым.",
        ru: "Через несколько месяцев я начал улавливать всё больше фраз.",
      },
      {
        en: "Making mistakes is not a problem; it's part of the process.",
        kk: "Қате жіберу — проблема емес, бұл үдерістің бір бөлігі.",
        ru: "Ошибаться — не проблема, это часть процесса.",
      },
      {
        en: "The secret is simple: practice a little every single day.",
        kk: "Құпиясы қарапайым: күн сайын аздап жаттығыңыз.",
        ru: "Секрет прост: практикуйтесь понемногу каждый день.",
      },
    ],
  },
  {
    id: "sleep",
    level: "intermediate",
    title: {
      en: "Why Sleep Matters",
      kk: "Ұйқы неге маңызды",
      ru: "Почему сон важен",
    },
    sentences: [
      {
        en: "Most adults need between seven and nine hours of sleep every night.",
        kk: "Ересектердің көбіне күн сайын түнде жеті-тоғыз сағат ұйқы қажет.",
        ru: "Большинству взрослых нужно от семи до девяти часов сна каждую ночь.",
      },
      {
        en: "However, many of us stay up late scrolling through our phones.",
        kk: "Алайда көбіміз телефон ақтарып, түн ортасына дейін ұйықтамаймыз.",
        ru: "Однако многие из нас засиживаются допоздна, листая телефон.",
      },
      {
        en: "While we sleep, the brain sorts and stores what we learned during the day.",
        kk: "Біз ұйықтап жатқанда ми күндіз үйренгенімізді реттеп, сақтайды.",
        ru: "Пока мы спим, мозг сортирует и сохраняет то, что мы узнали за день.",
      },
      {
        en: "That's why a good night's sleep can improve your memory.",
        kk: "Сондықтан түнгі жақсы ұйқы есте сақтау қабілетін жақсарта алады.",
        ru: "Вот почему хороший ночной сон может улучшить вашу память.",
      },
      {
        en: "People who don't get enough rest often feel stressed and find it hard to focus.",
        kk: "Жеткілікті демалмайтын адамдар жиі күйзеліп, назар аудара алмай қалады.",
        ru: "Люди, которые недостаточно отдыхают, часто испытывают стресс и с трудом сосредотачиваются.",
      },
      {
        en: "Experts recommend going to bed and waking up at the same time each day.",
        kk: "Мамандар күн сайын бір уақытта жатып, бір уақытта тұруға кеңес береді.",
        ru: "Эксперты советуют ложиться спать и просыпаться в одно и то же время каждый день.",
      },
      {
        en: "It also helps to keep your bedroom dark, quiet, and slightly cool.",
        kk: "Сондай-ақ жатын бөлмені қараңғы, тыныш әрі сәл салқын ұстау пайдалы.",
        ru: "Также полезно, чтобы в спальне было темно, тихо и немного прохладно.",
      },
      {
        en: "If you want to learn faster, don't sacrifice your sleep.",
        kk: "Тезірек үйренгіңіз келсе, ұйқыңызды құрбан етпеңіз.",
        ru: "Если хотите учиться быстрее, не жертвуйте сном.",
      },
    ],
  },
];
