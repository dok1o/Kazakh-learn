import { z } from "zod";
import type { Exercise, Lesson, Vocab } from "./curriculum";
export const text3Schema = z.object({
  kk: z.string().min(1),
  ru: z.string().min(1),
  en: z.string().min(1),
});
export type Text3 = z.infer<typeof text3Schema>;
export const c = (kk: string, ru: string, en: string): Text3 => ({
  kk,
  ru,
  en,
});
const wordSchema = z.object({
  id: z.string(),
  kz: z.string(),
  tr: z.string(),
  meaning: text3Schema,
  example: text3Schema,
});
export const culturalModuleSchema = z.object({
  id: z.string(),
  title: text3Schema,
  goal: text3Schema,
  story: text3Schema,
  grammar: text3Schema,
  words: z.array(wordSchema).length(3),
  dialogue: z.tuple([text3Schema, text3Schema, text3Schema]),
  model: text3Schema,
  question: text3Schema,
  answer: z.string(),
  feedback: text3Schema,
  place: z.string(),
  source: z.string().url(),
  review: z.literal("pending-review"),
});
const w = (
  id: string,
  kz: string,
  tr: string,
  meaning: Text3,
  example: Text3,
) => ({ id: `culture-${id}`, kz, tr, meaning, example });
// Original fictional encounters. Sources are further-reading context, not a claim
// that the people/events existed or that these translations have human approval.
export const culturalModules = z.array(culturalModuleSchema).parse([
  {
    id: "arrival",
    title: c("Алғашқы кездесу", "Первая встреча", "A first encounter"),
    place: "Қазақстан",
    goal: c(
      "Өзіңізді таныстырып, тіл үйреніп жүргеніңізді айту.",
      "Представиться и сказать, что вы учите язык.",
      "Introduce yourself and explain that you are learning the language.",
    ),
    story: c(
      "Лина Қазақстанға алғаш рет келді. Вокзалдың алдында оны жолсерік Әсел күтіп тұр. Лина барлық сөзді түсінбейді, бірақ әңгімені қазақша бастағысы келеді. «Сәлеметсіз бе! Менің атым — Лина. Мен қазақша үйреніп жүрмін», — дейді ол. Әсел асықпай жауап береді. Лина түсінбеген сөзін қайта сұрайды. Екеуі алдымен қайда баратынын картадан қарайды. Бұл сапарда мінсіз сөйлеу емес, бір-бірін түсінуге ұмтылу маңызды болады.",
      "Лина впервые приехала в Казахстан. Перед вокзалом её ждёт сопровождающая Асель. Лина понимает не все слова, но хочет начать разговор по-казахски: «Здравствуйте! Меня зовут Лина. Я учу казахский». Асель отвечает не спеша. Лина переспрашивает незнакомое слово. Они смотрят на карте, куда пойдут сначала. В поездке важнее стараться понять друг друга, чем говорить безупречно.",
      "Lina arrives in Kazakhstan for the first time. Asel, her guide, is waiting outside the station. Lina does not understand every word but wants to begin in Kazakh: Hello! My name is Lina. I am learning Kazakh. Asel answers slowly. Lina asks about an unfamiliar word. They check their first destination on a map. On this journey, trying to understand each other matters more than speaking perfectly.",
    ),
    grammar: c(
      "Менің атым — Лина: менің иелікті, атым бірінші жақ тәуелді тұлғаны білдіреді. Үйреніп жүрмін — жалғасып жатқан үдеріс. Бұл екі тіркесті дайын үлгі ретінде қолданыңыз.",
      "Менің атым — Лина: менің указывает на принадлежность, атым содержит окончание первого лица. Үйреніп жүрмін описывает продолжающийся процесс. Пока используйте эти выражения как готовые модели.",
      "Менің атым — Лина uses a possessive phrase for your name. Үйреніп жүрмін describes an ongoing learning process. Begin by using these complete models rather than inventing new endings.",
    ),
    words: [
      w(
        "guide",
        "жолсерік",
        "jolserik",
        c("сапарда бірге жүретін серік", "сопровождающий", "travel companion"),
        c(
          "Әсел — менің жолсерігім.",
          "Асель — моя сопровождающая.",
          "Asel is my travel companion.",
        ),
      ),
      w(
        "journey",
        "сапар",
        "sapar",
        c("бір жерге бару жолы", "поездка", "journey"),
        c("Сапар басталды.", "Поездка началась.", "The journey has begun."),
      ),
      w(
        "meeting",
        "танысу",
        "tanysu",
        c("бір-бірін алғаш білу", "знакомство", "getting acquainted"),
        c(
          "Танысу әңгімеден басталды.",
          "Знакомство началось с разговора.",
          "Getting acquainted began with a conversation.",
        ),
      ),
    ],
    dialogue: [
      c(
        "Сәлеметсіз бе! Атыңыз кім?",
        "Здравствуйте! Как вас зовут?",
        "Hello! What is your name?",
      ),
      c("Менің атым — Лина.", "Меня зовут Лина.", "My name is Lina."),
      c("Бұл сөмке ауыр.", "Эта сумка тяжёлая.", "This bag is heavy."),
    ],
    model: c(
      "Мен қазақша үйреніп жүрмін.",
      "Я учу казахский.",
      "I am learning Kazakh.",
    ),
    question: c(
      "Линаны кім күтіп тұр? Тек есімін жазыңыз.",
      "Кто ждёт Лину? Напишите только имя по-казахски.",
      "Who is waiting for Lina? Write only the name in Kazakh.",
    ),
    answer: "Әсел",
    feedback: c(
      "Әсел Линаны вокзалдың алдында күтіп тұр. Жолсеріктің есімі мәтінде анық берілген.",
      "В тексте прямо сказано: Асель ждёт Лину перед вокзалом.",
      "The story explicitly says that Asel is waiting outside the station.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
  {
    id: "almaty-walk",
    title: c(
      "Алматыда жол табу",
      "Найти дорогу в Алматы",
      "Finding your way in Almaty",
    ),
    place: "Алматы",
    goal: c(
      "Орынды сұрап, жаяу бағытты нақтылау.",
      "Спросить о месте и уточнить пеший маршрут.",
      "Ask where a place is and clarify a walking route.",
    ),
    story: c(
      "Таңертең Лина мен Әсел Алматыда серуенге шықты. Олар шағын кітап дүкенін іздеді. Картадағы белгі жақын көрінгенімен, көшенің арғы бетіне қауіпсіз жерден өту керек еді. Лина аялдама жанындағы адамнан жол сұрады. Ол оңға бұрылып, содан кейін жаяу жүруді түсіндірді. Лина бағытты өз сөзімен қайталап тексерді. Әсел тауға баратын соқпақ пен қаладағы жаяу жол бірдей емес екенін еске салды. Бүгінгі жоспар — асықпай жүріп, қаланың күнделікті үнін тыңдау.",
      "Утром Лина и Асель вышли гулять по Алматы. Они искали небольшой книжный магазин. На карте он казался близко, но улицу нужно было перейти в безопасном месте. Лина спросила дорогу у человека возле остановки. Он объяснил: повернуть направо, затем идти пешком. Лина повторила маршрут своими словами. Асель напомнила, что горная тропа и городской тротуар — не одно и то же. Сегодня они решили не спешить и прислушаться к повседневной жизни города.",
      "Lina and Asel take a morning walk in Almaty, looking for a small bookshop. It looks close on the map, but they need a safe place to cross the road. Lina asks someone near a stop for directions. He explains that they should turn right and then walk. Lina repeats the route to check it. Asel reminds her that a mountain trail is not the same as a city footpath. Today they plan to slow down and notice everyday city life.",
    ),
    grammar: c(
      "Қайда? орын мен бағытты сұрауы мүмкін: дүкен қайда? Алматыда тұлғасы орынды білдіреді. Оңға бұрылыңыз — сыпайы нұсқаулық. Картаға ғана емес, нақты қауіпсіз өткелге де назар аударыңыз.",
      "Қайда? спрашивает о месте или направлении. Алматыда обозначает место. Оңға бұрылыңыз — вежливая инструкция повернуть направо. Языковой пример не заменяет проверку безопасного перехода.",
      "Қайда? asks where a place is or where someone is going. Алматыда marks location. Оңға бұрылыңыз is a polite instruction to turn right. A language example is not a substitute for checking a safe crossing.",
    ),
    words: [
      w(
        "direction",
        "бағыт",
        "bağyt",
        c("қай жаққа жүру керегі", "направление", "direction"),
        c(
          "Бағытты қайталадым.",
          "Я повторила направление.",
          "I repeated the directions.",
        ),
      ),
      w(
        "stop",
        "аялдама",
        "aialdama",
        c("көлік тоқтайтын орын", "остановка", "stop"),
        c("Аялдама қайда?", "Где остановка?", "Where is the stop?"),
      ),
      w(
        "trail",
        "соқпақ",
        "soqpaq",
        c("тар жаяу жол", "тропа", "trail"),
        c("Бұл соқпақ тар.", "Эта тропа узкая.", "This trail is narrow."),
      ),
    ],
    dialogue: [
      c(
        "Кітап дүкені қайда?",
        "Где книжный магазин?",
        "Where is the bookshop?",
      ),
      c("Оңға бұрылыңыз.", "Поверните направо.", "Turn right."),
      c("Мен шай ішемін.", "Я пью чай.", "I drink tea."),
    ],
    model: c(
      "Кітап дүкені қайда?",
      "Где книжный магазин?",
      "Where is the bookshop?",
    ),
    question: c(
      "Олар қандай дүкен іздеді? «Кітап» не «киім» деп жазыңыз.",
      "Какой магазин они искали? Ответьте кітап или киім.",
      "What kind of shop were they looking for? Answer кітап or киім.",
    ),
    answer: "кітап",
    feedback: c(
      "Мәтінде шағын кітап дүкені аталған; киім дүкені туралы айтылмаған.",
      "В истории указан книжный магазин, не магазин одежды.",
      "The story names a bookshop, not a clothes shop.",
    ),
    source: "https://visitalmaty.kz/",
    review: "pending-review",
  },
  {
    id: "astana-river",
    title: c(
      "Астана: жағалаудағы кездесу",
      "Астана: встреча на набережной",
      "Astana: a riverside meeting",
    ),
    place: "Астана",
    goal: c(
      "Кездесу орнын және уақытын нақтылау.",
      "Уточнить время и место встречи.",
      "Clarify a meeting place and time.",
    ),
    story: c(
      "Лина Астанада досы Нұрмен кездесуге келісті. «Көпірдің жанында күтемін», — деген хабарлама жеткіліксіз болды: қай көпір және қай жағалау екені анық емес еді. Лина досына қайта жазды. Екеуі картадан бір нүктені таңдап, уақытын нақтылады. Жел күшейгенде, кездесуді жақын кітапхананың кіреберісіне ауыстыруға келісті. Лина қысқа хабарламаның өзі нақты болуы керегін түсінді. Қала туралы әсерін ол кейін жазады, ал қазір досын адаспай табу маңызды.",
      "В Астане Лина договорилась встретиться с Нуром. Сообщения «Жду у моста» оказалось недостаточно: какой мост и какой берег? Она написала снова. Они выбрали точку на карте и уточнили время. Когда ветер усилился, друзья перенесли встречу ко входу в ближайшую библиотеку. Лина поняла, что даже короткое сообщение должно быть точным. Впечатления о городе она запишет позже, а сейчас важно найти друга.",
      "In Astana, Lina arranges to meet Nur. His message, I will wait near the bridge, is not precise enough: which bridge and which bank? Lina writes again. They choose a map point and confirm the time. When the wind strengthens, they move their meeting to the entrance of a nearby library. Even a short message needs clear details. Lina will write about the city later; first she wants to find her friend.",
    ),
    grammar: c(
      "Көпірдің жанында тіркесінде көпірдің — ілік септік, жанында орын қатынасын білдіреді. Сағат үште — уақыт үлгісі. Қай көпір? деген сұрақ белгісіздікті азайтады.",
      "Көпірдің жанында означает «рядом с мостом»: көпірдің стоит в родительном падеже. Сағат үште — «в три часа». Уточняющий вопрос қай көпір? помогает избежать двусмысленности.",
      "Көпірдің жанында means near the bridge, using a genitive phrase. Сағат үште means at three o'clock. Қай көпір? asks which bridge and reduces ambiguity.",
    ),
    words: [
      w(
        "bank",
        "жағалау",
        "jağalau",
        c("өзен не көл жиегі", "берег, набережная", "bank, riverside"),
        c(
          "Біз жағалауда кездестік.",
          "Мы встретились на набережной.",
          "We met by the riverside.",
        ),
      ),
      w(
        "wind",
        "жел",
        "jel",
        c("ауаның қозғалысы", "ветер", "wind"),
        c("Жел күшейді.", "Ветер усилился.", "The wind became stronger."),
      ),
      w(
        "bridge",
        "көпір",
        "köpir",
        c("екі жақты жалғайтын құрылыс", "мост", "bridge"),
        c(
          "Көпірдің жанында күтемін.",
          "Я жду возле моста.",
          "I am waiting near the bridge.",
        ),
      ),
    ],
    dialogue: [
      c("Қай көпірдің жанында?", "Возле какого моста?", "Near which bridge?"),
      c(
        "Орнын картадан жіберейін.",
        "Я отправлю место на карте.",
        "Let me send the location on a map.",
      ),
      c(
        "Бұл бауырсақ дәмді.",
        "Этот бауырсак вкусный.",
        "This baursak is tasty.",
      ),
    ],
    model: c(
      "Біз сағат үште кездесеміз.",
      "Мы встретимся в три часа.",
      "We will meet at three o'clock.",
    ),
    question: c(
      "Кездесу соңында қай жерге ауысты? «Кітапхана» не «базар» деп жазыңыз.",
      "Куда перенесли встречу? Напишите кітапхана или базар.",
      "Where was the meeting moved? Write кітапхана or базар.",
    ),
    answer: "кітапхана",
    feedback: c(
      "Достар кітапхананың кіреберісін таңдады. Бірінші белгі — көпір, соңғы келісілген орын — кітапхана.",
      "Друзья выбрали вход в библиотеку. Отличайте исходный ориентир от окончательного решения.",
      "They chose the library entrance. Distinguish the initial landmark from the final agreement.",
    ),
    source: "https://visitastana.kz/",
    review: "pending-review",
  },
  {
    id: "hospitality",
    title: c("Қонаққа бару", "В гостях", "An invitation"),
    place: "Қонақжайлық",
    goal: c(
      "Шақыруды қабылдау не сыпайы бас тарту.",
      "Принять приглашение или вежливо отказаться.",
      "Accept an invitation or decline politely.",
    ),
    story: c(
      "Әсел Линаны үйіне шайға шақырды. Лина шақыруға қуанды, бірақ бүгін ерте кетуі керек екенін алдын ала айтты. Есік алдында ол аяқкиім туралы үй иесінен сұрады: әр үйдің тәртібі бірдей болмауы мүмкін. Әсел қонағына қолайлы орын ұсынды. Лина бөлмені суретке түсірмес бұрын рұқсат сұрады. Әңгімеде екеуі өздеріне жайлы шекараны ашық айтты. Қонақжайлық бұл кездесуде міндеттеу емес, бір-бірінің таңдауын құрметтеу арқылы көрінді.",
      "Асель пригласила Лину домой на чай. Лина обрадовалась, но заранее сказала, что ей нужно уйти пораньше. У двери она спросила хозяйку об обуви: правила в разных домах могут различаться. Асель предложила удобное место. Прежде чем фотографировать комнату, Лина спросила разрешения. Они открыто обозначили свои границы. В этой встрече гостеприимство проявилось не в принуждении, а в уважении к выбору друг друга.",
      "Asel invites Lina home for tea. Lina is pleased but explains that she needs to leave early. At the door she asks about shoes, since households may have different customs. Asel offers her a comfortable seat. Before taking a photograph of the room, Lina asks permission. They explain their boundaries openly. In this encounter, hospitality means respecting each other's choices rather than creating an obligation.",
    ),
    grammar: c(
      "Бола ма? рұқсат сұрауға көмектеседі: суретке түсіруге бола ма? Жоқ, рақмет — сыпайы бас тартудың қысқа үлгісі. Рұқсат берілмесе, әрекетті жасамаңыз.",
      "Бола ма? используется для запроса разрешения: суретке түсіруге бола ма? — можно фотографировать? Жоқ, рақмет — краткий вежливый отказ. Отказ нужно уважать.",
      "Бола ма? helps ask permission: суретке түсіруге бола ма? means may I take a photograph? Жоқ, рақмет is a brief polite refusal. Respect a refusal.",
    ),
    words: [
      w(
        "guest",
        "қонақ",
        "qonaq",
        c("шақырылып келген адам", "гость", "guest"),
        c(
          "Қонақ ерте келді.",
          "Гость пришёл рано.",
          "The guest arrived early.",
        ),
      ),
      w(
        "permission",
        "рұқсат",
        "rūqsat",
        c("әрекетке келісім", "разрешение", "permission"),
        c(
          "Алдымен рұқсат сұрадым.",
          "Сначала я спросила разрешения.",
          "I asked permission first.",
        ),
      ),
      w(
        "honour-seat",
        "төр",
        "tör",
        c(
          "бөлменің құрметті орны",
          "почётное место в комнате",
          "place of honour in a room",
        ),
        c(
          "Әсел төрге орын ұсынды.",
          "Асель предложила почётное место.",
          "Asel offered a place of honour.",
        ),
      ),
    ],
    dialogue: [
      c("Тағы шай ішесіз бе?", "Будете ещё чай?", "Would you like more tea?"),
      c(
        "Жоқ, рақмет. Маған жеткілікті.",
        "Нет, спасибо. Мне достаточно.",
        "No, thank you. I have had enough.",
      ),
      c("Сен ішуге міндеттісің.", "Ты обязан пить.", "You must drink."),
    ],
    model: c(
      "Алдымен рұқсат сұраймын.",
      "Сначала я спрашиваю разрешения.",
      "I ask permission first.",
    ),
    question: c(
      "Лина суретке түсіру алдында не сұрады? Бір сөзбен жазыңыз.",
      "Что Лина спросила перед фотографированием? Одно казахское слово.",
      "What did Lina ask for before taking a photograph? One Kazakh word.",
    ),
    answer: "рұқсат",
    feedback: c(
      "Суретке түсіру алдында рұқсат сұралды. Шақыру кез келген әрекетке автоматты келісім емес.",
      "Перед фотографированием она спросила разрешения. Приглашение не означает согласия на любые действия.",
      "She asked permission first. An invitation is not automatic consent to every action.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
  {
    id: "dastarkhan",
    title: c(
      "Дастарқан басындағы әңгіме",
      "Разговор за дастарханом",
      "At the dastarkhan",
    ),
    place: "Дастарқан",
    goal: c(
      "Тағам ұсыну және тағам құрамы туралы сұрау.",
      "Предложить еду и спросить о составе блюда.",
      "Offer food and ask about its ingredients.",
    ),
    story: c(
      "Шағын кездесуде Әсел дастарқанға бауырсақ қойды. Лина жаңа тағамның атауын дәптеріне жазды. Ол тағамның құрамын білгісі келді, сондықтан болжам жасамай, үй иесінен сұрады. Әсел білетін құрамын айтты, ал нақты білмегенін ашық мойындады. Лина тек өзіне қауіпсіз тағамды таңдады. Достар тамақтың атауларын қайталап, әңгімелерін жалғастырды. Бір дастарқан барлық отбасының ас мәзірін білдірмейді: бұл — екі адамның нақты кездесуі ғана.",
      "На небольшой встрече Асель поставила на дастархан баурсаки. Лина записала новое название в тетрадь. Она хотела узнать состав и вместо догадок спросила хозяйку. Асель перечислила известные ингредиенты и честно сказала, чего не знает. Лина выбрала только безопасную для себя еду. Друзья повторили названия блюд и продолжили разговор. Один дастархан не представляет меню всех семей: это конкретная встреча двух людей.",
      "At a small gathering, Asel puts baursak on the dastarkhan. Lina writes the new name in her notebook. She wants to know the ingredients, so she asks rather than guessing. Asel describes what she knows and acknowledges what she does not. Lina chooses only food that is safe for her. They practise the food names and continue talking. One table does not represent every family's menu: this is a particular encounter between two people.",
    ),
    grammar: c(
      "Бар ма? бір нәрсенің бар-жоғын сұрайды: құрамында сүт бар ма? Ма бөлек жазылады. Бұл тілдік үлгі медициналық кеңес емес; құрам белгісіз болса, қауіпсіздікті тексеріңіз.",
      "Бар ма? спрашивает о наличии: құрамында сүт бар ма? — есть ли в составе молоко? Ма пишется отдельно. Это языковой пример, не медицинская рекомендация.",
      "Бар ма? asks whether something is present: құрамында сүт бар ма? means does it contain milk? Ма is written separately. This language model is not medical advice.",
    ),
    words: [
      w(
        "table",
        "дастарқан",
        "dastarqan",
        c(
          "ас пен қонақ күтуге қатысты ұғым",
          "дастархан, накрытый стол",
          "dastarkhan, a laid table",
        ),
        c("Дастарқан дайын.", "Дастархан готов.", "The table is ready."),
      ),
      w(
        "baursak",
        "бауырсақ",
        "bauyrsaq",
        c(
          "майға пісірілетін қамыр тағамы",
          "баурсак, жареное изделие из теста",
          "baursak, a fried dough food",
        ),
        c("Бұл бауырсақ па?", "Это баурсак?", "Is this baursak?"),
      ),
      w(
        "offering",
        "ұсыну",
        "ūsynu",
        c("таңдауға не қабылдауға беру", "предлагать", "to offer"),
        c(
          "Тағам ұсыну — міндеттеу емес.",
          "Предложить еду — не значит принуждать.",
          "Offering food is not forcing it on someone.",
        ),
      ),
    ],
    dialogue: [
      c(
        "Құрамында сүт бар ма?",
        "В составе есть молоко?",
        "Does it contain milk?",
      ),
      c(
        "Нақты білмеймін, тексерейік.",
        "Точно не знаю, давайте проверим.",
        "I am not certain; let's check.",
      ),
      c(
        "Білмесем де, міндетті түрде қауіпсіз.",
        "Даже не зная, обещаю, что безопасно.",
        "Even without knowing, I promise it is safe.",
      ),
    ],
    model: c(
      "Құрамында сүт бар ма?",
      "В составе есть молоко?",
      "Does it contain milk?",
    ),
    question: c(
      "Әсел дастарқанға не қойды? Бір сөзбен жазыңыз.",
      "Что Асель поставила на стол? Одно слово по-казахски.",
      "What did Asel put on the table? One Kazakh word.",
    ),
    answer: "бауырсақ",
    feedback: c(
      "Мәтінде бауырсақ аталған. Оның нақты құрамы туралы мәтін толық мәлімет бермейді.",
      "В тексте названы баурсаки, но их точный состав не установлен.",
      "The story names baursak but does not establish its exact ingredients.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
  {
    id: "green-bazaar",
    title: c("Зелёный базарда", "На Зелёном базаре", "At the Green Bazaar"),
    place: "Алматы · Зелёный базар",
    goal: c(
      "Салмақ пен бағаны нақтылап, сатып алу не бас тарту.",
      "Уточнить вес и цену, купить или отказаться.",
      "Clarify weight and price, then buy or decline.",
    ),
    story: c(
      "Лина Әселмен бірге Зелёный базарға барды. Ол алманың бағасын көрді, бірақ баға бір данаға ма, әлде бір келіге ме екенін түсінбеді. Сатушыдан сұраған соң, жарты келі алуды таңдады. Сатушы алманы таразыға қойды. Лина сөмкесін ұсынды да, артық қаптама сұрамады. Ол бағамен келіспесе, сыпайы бас тартуға болатынын білді. Бұл әңгімедегі баға мен сауда жағдайы — оқу мысалы; нақты нарық бағасы ретінде берілмейді.",
      "Лина и Асель пришли на Зелёный базар. Лина увидела цену на яблоки, но не поняла, за штуку она или за килограмм. Уточнив у продавца, она выбрала полкилограмма. Продавец положил яблоки на весы. Лина предложила свою сумку и не попросила лишнюю упаковку. Она знала, что может вежливо отказаться, если цена не подходит. Ситуация учебная и не сообщает действительные рыночные цены.",
      "Lina visits the Green Bazaar with Asel. She sees a price for apples but cannot tell whether it is per item or per kilogram. After asking the seller, she chooses half a kilogram. The seller puts the apples on the scales. Lina offers her own bag rather than asking for extra packaging. She knows she can politely decline if the price does not suit her. This learning scenario is not a report of current market prices.",
    ),
    grammar: c(
      "Жарты келі алма тіркесінде мөлшерден кейін алма көптік жалғауынсыз тұр. Қанша? бағаны не мөлшерді сұрай алады, сондықтан бір келісі қанша? деп нақтылаңыз.",
      "В жарты келі алма после обозначения количества алма употребляется без множественного окончания. Қанша? может спрашивать и о цене, и о количестве: уточняйте бір келісі қанша?",
      "In жарты келі алма, the noun алма has no plural ending after the quantity. Қанша? can ask about price or quantity, so specify бір келісі қанша? for the price per kilogram.",
    ),
    words: [
      w(
        "scales",
        "таразы",
        "tarazy",
        c("салмақ өлшейтін құрал", "весы", "scales"),
        c(
          "Алма таразыда тұр.",
          "Яблоки на весах.",
          "The apples are on the scales.",
        ),
      ),
      w(
        "kilogram",
        "келі",
        "keli",
        c("килограмм өлшемінің атауы", "килограмм", "kilogram"),
        c(
          "Жарты келі алма беріңізші.",
          "Дайте полкилограмма яблок, пожалуйста.",
          "Half a kilogram of apples, please.",
        ),
      ),
      w(
        "bag",
        "сөмке",
        "sömke",
        c("зат салатын бұйым", "сумка", "bag"),
        c("Менің сөмкем бар.", "У меня есть сумка.", "I have a bag."),
      ),
    ],
    dialogue: [
      c(
        "Бір келісі қанша?",
        "Сколько стоит килограмм?",
        "How much is a kilogram?",
      ),
      c(
        "Алдымен салмағын нақтылайық.",
        "Сначала уточним вес.",
        "Let's clarify the weight first.",
      ),
      c("Қай көпірдің жанында?", "Возле какого моста?", "Near which bridge?"),
    ],
    model: c("Менің сөмкем бар.", "У меня есть сумка.", "I have a bag."),
    question: c(
      "Сатушы алманы неге қойды? «Таразыға» не «үстелге» деп жазыңыз.",
      "Куда продавец положил яблоки? Напишите таразыға или үстелге.",
      "Where did the seller put the apples? Write таразыға or үстелге.",
    ),
    answer: "таразыға",
    feedback: c(
      "Салмақты білу үшін алма таразыға қойылды. Мәтінде нақты баға берілмеген.",
      "Яблоки положили на весы для взвешивания. Конкретной цены в тексте нет.",
      "The apples were put on the scales to check their weight. No specific price is given.",
    ),
    source: "https://visitalmaty.kz/",
    review: "pending-review",
  },
  {
    id: "nauryz",
    title: c(
      "Наурыздағы жылы тілек",
      "Тёплое пожелание на Наурыз",
      "A Nauryz wish",
    ),
    place: "Наурыз",
    goal: c(
      "Мерекемен құттықтап, тілек айту.",
      "Поздравить с праздником и выразить пожелание.",
      "Offer a greeting and a wish for a celebration.",
    ),
    story: c(
      "Көктемде Лина достарымен ауладағы шағын Наурыз кездесуіне келді. Біреулер ән айтты, басқалары жаңа таныстарымен сөйлесті. Әсел Линаға бір ғана дайын сөзді жаттауды емес, шын айтқысы келген тілекті таңдауды ұсынды. Лина «Амандық тілеймін!» деді. Қасында тұрған бала бұл сөздің мағынасын сұрады. Лина амандықты денсаулықпен және тыныштықпен байланыстырды. Кездесудің бағдарламасы көрші ауладағы мерекеден өзгеше еді. Сондықтан олар өз тәжірибесін барлық отбасыға ортақ ереже деп атамады.",
      "Весной Лина пришла с друзьями на небольшую встречу во дворе к Наурызу. Кто-то пел, другие знакомились. Асель предложила не просто заучить фразу, а выбрать искреннее пожелание. Лина сказала: «Амандық тілеймін!» Ребёнок рядом спросил о значении. Она связала амандық со здоровьем и спокойствием. Программа отличалась от праздника в соседнем дворе, поэтому друзья не называли свой опыт правилом для всех семей.",
      "In spring, Lina joins friends at a small neighbourhood Nauryz gathering. Some people sing while others meet new neighbours. Asel suggests choosing a sincere wish rather than merely memorising a phrase. Lina says Амандық тілеймін! A child asks what it means. Lina connects well-being with health and peace. Their gathering differs from a celebration in the next courtyard, so they do not describe their experience as a rule for every family.",
    ),
    grammar: c(
      "Тілеймін бірінші жақтағы ниетті білдіреді. Сізге амандық тілеймін дегенде сізге — адресат, амандық — тілектің мазмұны. Құтты болсын — құттықтаудың дайын үлгісі.",
      "Тілеймін выражает пожелание от первого лица. В сізге амандық тілеймін форма сізге называет адресата, амандық — содержание пожелания. Құтты болсын — готовая поздравительная формула.",
      "Тілеймін expresses a first-person wish. In сізге амандық тілеймін, сізге names the recipient and амандық the well-being wished for. Құтты болсын is a conventional congratulatory expression.",
    ),
    words: [
      w(
        "spring",
        "көктем",
        "köktem",
        c("қыстан кейінгі жыл мезгілі", "весна", "spring"),
        c("Көктем келді.", "Пришла весна.", "Spring has arrived."),
      ),
      w(
        "wish",
        "тілек",
        "tilek",
        c("жақсылыққа бағытталған сөз", "пожелание", "wish"),
        c(
          "Мен жылы тілек айттым.",
          "Я высказала тёплое пожелание.",
          "I offered a warm wish.",
        ),
      ),
      w(
        "celebration",
        "мереке",
        "mereke",
        c("атап өтілетін қуанышты күн", "праздник", "celebration"),
        c("Мереке құтты болсын!", "С праздником!", "Happy celebration!"),
      ),
    ],
    dialogue: [
      c("Наурыз құтты болсын!", "С Наурызом!", "Happy Nauryz!"),
      c(
        "Рақмет! Сізге амандық тілеймін.",
        "Спасибо! Желаю вам благополучия.",
        "Thank you! I wish you well-being.",
      ),
      c(
        "Бұл заттың салмағы қанша?",
        "Сколько весит этот предмет?",
        "How much does this item weigh?",
      ),
    ],
    model: c(
      "Сізге амандық тілеймін.",
      "Желаю вам благополучия.",
      "I wish you well-being.",
    ),
    question: c(
      "Бұл кездесу қай мезгілде болды? «Көктемде» не «қыста» деп жазыңыз.",
      "Когда состоялась встреча? Напишите көктемде или қыста.",
      "In which season did the gathering take place? Write көктемде or қыста.",
    ),
    answer: "көктемде",
    feedback: c(
      "Әңгіменің басында көктем аталған. Бұл сұрақ нақты оқу оқиғасына қатысты.",
      "В начале рассказа указана весна. Вопрос относится к этому учебному событию.",
      "The story begins in spring. The question concerns this particular fictional event.",
    ),
    source:
      "https://ich.unesco.org/en/RL/novruz-nowrouz-nooruz-navruz-nauroz-nevruz-02097",
    review: "pending-review",
  },
  {
    id: "turkestan",
    title: c(
      "Түркістанда баяу қарау",
      "Внимательный взгляд на Туркестан",
      "Looking closely in Turkestan",
    ),
    place: "Түркістан",
    goal: c(
      "Мәдени орында рұқсат пен ережені сұрау.",
      "Спросить о разрешениях и правилах культурного места.",
      "Ask about permissions and rules at a cultural site.",
    ),
    story: c(
      "Түркістанға келгенде Лина кесене туралы жазбаны асықпай оқыды. Ол сәулеттің әдемілігіне ғана емес, орынның мағынасына да назар аударғысы келді. Кіреберісте суретке түсіру ережесін сұрады. Нұсқаушы кей жердегі талапты бөлек тексеру керегін айтты. Күн ыстық болғандықтан, топ көлеңкеде демалды. Лина көргенін сипаттайтын сөздер мен тарихи деректерді дәптерде екі бөлек бағанға жазды. Өз әсерін факт ретінде ұсынбау — осы сапардағы тілдік әрі зерттеушілік мақсаты болды.",
      "В Туркестане Лина внимательно прочла надпись о мавзолее. Её интересовала не только красота архитектуры, но и смысл места. На входе она спросила о правилах фотографии. Сотрудник объяснил, что требования отдельных зон нужно уточнять. Из-за жары группа отдохнула в тени. Лина разделила в тетради описания собственных впечатлений и исторические сведения. Не выдавать впечатление за факт стало языковой и исследовательской целью поездки.",
      "In Turkestan, Lina reads an inscription about a mausoleum carefully. She wants to notice not just the architecture's beauty but also the meaning of the place. At the entrance she asks about photography rules. A guide explains that particular areas may have separate requirements. The group rests in the shade because of the heat. In her notebook, Lina separates her own impressions from historical information. Not presenting an impression as a fact becomes a goal of the visit.",
    ),
    grammar: c(
      "Бола ма? рұқсатты, болмайды тыйымды білдіре алады. Суретке түсіруге бола ма? деген сұраққа нақты жауап күтіңіз. Тілдік үлгі орынның шынайы ережесін бекітпейді.",
      "Бола ма? запрашивает разрешение; болмайды может обозначать запрет. Дождитесь ответа на суретке түсіруге бола ма? Языковой пример не устанавливает правила конкретного объекта.",
      "Бола ма? asks permission, while болмайды can indicate prohibition. Wait for an answer to суретке түсіруге бола ма? A language example does not establish a site's actual rules.",
    ),
    words: [
      w(
        "mausoleum",
        "кесене",
        "kesene",
        c("ескерткіштік жерлеу құрылысы", "мавзолей", "mausoleum"),
        c(
          "Біз кесене туралы оқыдық.",
          "Мы прочитали о мавзолее.",
          "We read about the mausoleum.",
        ),
      ),
      w(
        "heritage",
        "мұра",
        "mūra",
        c("кейінгі ұрпаққа қалған құндылық", "наследие", "heritage"),
        c(
          "Мұраны құрметтейміз.",
          "Мы уважаем наследие.",
          "We respect heritage.",
        ),
      ),
      w(
        "shade",
        "көлеңке",
        "köleŋke",
        c("жарық түспейтін сая жер", "тень", "shade"),
        c(
          "Көлеңкеде демалдық.",
          "Мы отдохнули в тени.",
          "We rested in the shade.",
        ),
      ),
    ],
    dialogue: [
      c(
        "Мұнда суретке түсіруге бола ма?",
        "Здесь можно фотографировать?",
        "May I take photographs here?",
      ),
      c(
        "Алдымен осы аймақтың ережесін тексерейік.",
        "Сначала проверим правила этой зоны.",
        "Let's check this area's rules first.",
      ),
      c(
        "Рұқсатсыз бәрін түсіре беріңіз.",
        "Фотографируйте всё без разрешения.",
        "Photograph everything without permission.",
      ),
    ],
    model: c(
      "Көлеңкеде демалайық.",
      "Давайте отдохнём в тени.",
      "Let's rest in the shade.",
    ),
    question: c(
      "Топ қайда демалды? «Көлеңкеде» не «пойызда» деп жазыңыз.",
      "Где отдохнула группа? Напишите көлеңкеде или пойызда.",
      "Where did the group rest? Write көлеңкеде or пойызда.",
    ),
    answer: "көлеңкеде",
    feedback: c(
      "Әңгімеде ыстықта көлеңкеде демалғаны айтылған. Құрылыс тарихы туралы қосымша дерек бұл сұраққа қажет емес.",
      "В рассказе группа отдыхает в тени из-за жары; исторические сведения для ответа не нужны.",
      "The group rests in the shade because of the heat. No additional historical claim is needed to answer.",
    ),
    source: "https://whc.unesco.org/en/list/1103/",
    review: "pending-review",
  },
  {
    id: "jetisu",
    title: c(
      "Жетісуда із қалдырмау",
      "Не оставлять следов в Жетісу",
      "Leaving no litter in Jetisu",
    ),
    place: "Жетісу",
    goal: c(
      "Ортақ сапар ережесін келісіп, жауапкершілікті бөлу.",
      "Согласовать правила поездки и распределить ответственность.",
      "Agree on shared travel rules and responsibilities.",
    ),
    story: c(
      "Жетісуға сапарда топ бұлаққа жақын жерге тоқтады. Лина су мөлдір көрінгенімен, оның ішуге жарамдылығы сыртқы түрінен анықталмайтынын айтты. Олар өздері алып келген суды пайдаланды. Жағадағы қоқысты көргенде, топ алдымен өз қалдықтарын жинауды тексерді. Әсел белгіленген жолдан шықпауды ұсынды. Достар бұл жерді әдемі суреттің фоны ғана емес, басқа тіршілікке ортақ орта деп қарастырды. Қайтарда әркім өз міндетін орындағанын айтып, бір-бірін кінәламай тексерді.",
      "Во время поездки по Жетісу группа остановилась неподалёку от родника. Лина заметила: прозрачность не доказывает, что воду можно пить. Они использовали привезённую воду. Увидев мусор на берегу, друзья сначала проверили, собрали ли собственные отходы. Асель предложила оставаться на обозначенной дороге. Для них это место было не только фоном красивой фотографии, но и общей средой живых существ. На обратном пути каждый проверил свою обязанность без взаимных обвинений.",
      "On a trip in Jetisu, the group stops near a spring. Lina notes that clear-looking water is not proof that it is safe to drink. They use the water they brought. Seeing litter by the bank, they first check their own waste. Asel suggests staying on the marked route. They regard the place as a shared living environment, not merely a photograph's background. Before leaving, everyone checks their responsibilities without blaming one another.",
    ),
    grammar: c(
      "-Май/-мей көсемшесі болымсыз амалға қатысады: жолдан шықпай жүреміз. Қалдықты алып кетеміз — ортақ әрекет жоспары. Бұл үлгілер табиғаттағы қауіпсіздік нұсқаулығын толық алмастырмайды.",
      "Форма -май/-мей участвует в выражении отрицательного сопутствующего действия: жолдан шықпай жүреміз — идём, не сходя с дороги. Қалдықты алып кетеміз — общий план действий, не полная инструкция безопасности.",
      "The -май/-мей form can express an action not being performed alongside another: жолдан шықпай жүреміз means we walk without leaving the path. Қалдықты алып кетеміз states a shared plan, not a complete safety protocol.",
    ),
    words: [
      w(
        "spring-water",
        "бұлақ",
        "būlaq",
        c("жерден шығатын су көзі", "родник", "spring"),
        c(
          "Бұлаққа жақындадық.",
          "Мы подошли ближе к роднику.",
          "We approached the spring.",
        ),
      ),
      w(
        "shore",
        "жаға",
        "jağa",
        c("судың шеті", "берег", "shore"),
        c(
          "Жағада тоқтадық.",
          "Мы остановились на берегу.",
          "We stopped by the shore.",
        ),
      ),
      w(
        "waste",
        "қалдық",
        "qaldyq",
        c("пайдаланғаннан кейін қалған зат", "отходы", "waste"),
        c(
          "Қалдықты алып кетеміз.",
          "Мы уносим отходы с собой.",
          "We take our waste away.",
        ),
      ),
    ],
    dialogue: [
      c(
        "Қалдықты осында қалдырамыз ба?",
        "Оставим отходы здесь?",
        "Shall we leave the waste here?",
      ),
      c(
        "Жоқ, өзімізбен алып кетеміз.",
        "Нет, заберём с собой.",
        "No, we will take it with us.",
      ),
      c(
        "Иә, қай жерге болса да тастай бер.",
        "Да, бросай где угодно.",
        "Yes, throw it anywhere.",
      ),
    ],
    model: c(
      "Қалдықты алып кетеміз.",
      "Мы заберём отходы с собой.",
      "We will take our waste away.",
    ),
    question: c(
      "Олар ішетін суды өздері әкелді ме? «Иә» не «жоқ» деп жазыңыз.",
      "Они привезли питьевую воду с собой? Ответьте иә или жоқ.",
      "Did they bring their drinking water? Answer иә or жоқ.",
    ),
    answer: "иә",
    feedback: c(
      "Олар өздері алып келген суды пайдаланды; мөлдірліктен қауіпсіздік туралы қорытынды жасамады.",
      "Они использовали привезённую воду, а не сделали вывод о безопасности по прозрачности.",
      "They used the water they brought instead of inferring safety from its appearance.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
  {
    id: "nature",
    title: c(
      "Табиғатты алыстан бақылау",
      "Наблюдать природу на расстоянии",
      "Observing nature at a distance",
    ),
    place: "Қазақстан табиғаты",
    goal: c(
      "Бақылағанды болжамнан ажыратып сипаттау.",
      "Описать наблюдение, отделив его от предположения.",
      "Describe an observation separately from an inference.",
    ),
    story: c(
      "Лина қорық туралы ақпарат оқып, бақылау сапарына дайындалды. Нұсқаушы жануарға жақындамай, арақашықтық сақтау керегін түсіндірді. Жолда топ алыстан қозғалған сұлбаны көрді. Біреуі оның қандай жануар екенін болжады, бірақ Лина дәптеріне тек анық көргенін жазды. Ол жануарды тамақпен шақырудан бас тартты. Кейін топ белгісіз белгіні маманмен бірге талқылауға келісті. Табиғатпен кездесу бұл жолы әсерлі сурет түсіру жарысы емес, сабырлы бақылау сабағы болды.",
      "Лина прочла информацию о заповеднике и подготовилась к наблюдательной поездке. Инструктор объяснил необходимость держать дистанцию от животных. В пути группа увидела вдали движущийся силуэт. Один участник предположил, что это за зверь, но Лина записала только то, что ясно видела. Она отказалась приманивать животное едой. Позже группа решила обсудить неопределённые признаки со специалистом. Встреча с природой стала уроком спокойного наблюдения, а не соревнованием за эффектный кадр.",
      "Lina reads about a nature reserve before an observation trip. An instructor explains why they must keep their distance from animals. The group notices a moving shape far away. Someone guesses what animal it is, but Lina records only what she can clearly see. She refuses to lure it with food. They agree to discuss uncertain features with a specialist later. The encounter becomes a lesson in patient observation rather than a contest for dramatic photographs.",
    ),
    grammar: c(
      "Көрдім — жедел өткен шақтағы бақылау. Мүмкін сөзі болжамды білдіре алады. «Мүмкін, бұл...» деген ойды дәл көрген дерекпен теңестірмеңіз.",
      "Көрдім — форма прошедшего времени для наблюдения. Мүмкін может обозначать предположение. Не приравнивайте «возможно, это...» к точно установленному факту.",
      "Көрдім is a past-tense observation. Мүмкін can mark a possibility. Do not equate a statement beginning perhaps with an established observation.",
    ),
    words: [
      w(
        "reserve",
        "қорық",
        "qoryq",
        c("табиғатты қорғауға арналған аумақ", "заповедник", "nature reserve"),
        c(
          "Қорықтың ережесін оқыдым.",
          "Я прочитала правила заповедника.",
          "I read the reserve's rules.",
        ),
      ),
      w(
        "observation",
        "бақылау",
        "baqylau",
        c("мұқият қарап, белгілеу әрекеті", "наблюдение", "observation"),
        c(
          "Бақылау сабырды қажет етеді.",
          "Наблюдение требует терпения.",
          "Observation requires patience.",
        ),
      ),
      w(
        "distance",
        "қашықтық",
        "qaşyqtyq",
        c("екі нүктенің арасы", "расстояние", "distance"),
        c(
          "Қашықтықты сақтаймыз.",
          "Мы сохраняем дистанцию.",
          "We keep our distance.",
        ),
      ),
    ],
    dialogue: [
      c("Бұл қандай жануар?", "Что это за животное?", "What animal is that?"),
      c(
        "Анық көрмедім, әзірге білмеймін.",
        "Я не разглядела, пока не знаю.",
        "I could not see clearly; I do not know yet.",
      ),
      c(
        "Көрмесем де, нақты білемін.",
        "Даже не разглядев, точно знаю.",
        "Even without seeing clearly, I know for certain.",
      ),
    ],
    model: c(
      "Мен алыстан бақыладым.",
      "Я наблюдала издалека.",
      "I observed from a distance.",
    ),
    question: c(
      "Лина жануарды тамақпен шақырды ма? «Иә» не «жоқ» деп жазыңыз.",
      "Лина приманивала животное едой? Ответьте иә или жоқ.",
      "Did Lina lure the animal with food? Answer иә or жоқ.",
    ),
    answer: "жоқ",
    feedback: c(
      "Лина тамақпен шақырудан бас тартты. Әрекет туралы нақты сөйлем болжамнан бөлек берілген.",
      "Лина отказалась приманивать животное. Это действие прямо названо в тексте.",
      "Lina refused to lure the animal. The action is explicitly stated, unlike the animal's uncertain identity.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
  {
    id: "music",
    title: c(
      "Күйді тыңдауға дайындық",
      "Готовимся слушать кюй",
      "Preparing to listen to a kui",
    ),
    place: "Домбыра · қазіргі музыка",
    goal: c(
      "Музыка туралы сұрап, тыңдау әсерін сипаттау.",
      "Спросить о музыке и описать впечатление от прослушивания.",
      "Ask about music and describe a listening impression.",
    ),
    story: c(
      "Мектептегі ашық кездесуге домбырашы келді. Лина аспапты жақыннан көргісі келді, бірақ қолына алмас бұрын рұқсат сұрады. Орындаушы күйдің атауын айтып, тыңдаушылардан өз әсерін кейін бөлісуді өтінді. Лина ырғақ туралы бір сұрақ дайындады. Досының әсері өзінікінен өзгеше болғанда, ол бір ғана дұрыс сезім болмайтынын түсінді. Бұл жазбаша әңгіме күйдің аудиосын алмастырмайды: нақты тыңдау тапсырмасы үшін рұқсат етілген орындауды бөлек тыңдау қажет.",
      "На открытую школьную встречу пришёл домбрист. Лина хотела рассмотреть инструмент, но сначала спросила разрешения взять его. Исполнитель назвал кюй и попросил поделиться впечатлениями после прослушивания. Лина подготовила вопрос о ритме. Когда впечатление друга отличилось от её собственного, она поняла, что единственно правильного чувства нет. Письменная история не заменяет аудиозапись кюя: для настоящего слушания нужно отдельно прослушать разрешённое исполнение.",
      "A dombra player visits an open school gathering. Lina wants to examine the instrument but asks permission before holding it. The musician names the kui and invites listeners to share their impressions afterwards. Lina prepares a question about rhythm. When a friend's impression differs from hers, she realises that there is no single correct feeling. This written story does not replace a recording: an authorised performance is needed for an actual listening task.",
    ),
    grammar: c(
      "Меніңше қыстырмасы жеке пікірді көрсетеді: меніңше, ырғақ ширақ. Тыңдадым — өткен әрекет; тыңдағым келеді — ниет. Аудионы қоспай тұрып тыңдадым деп белгілемеңіз.",
      "Меніңше вводит личное мнение: меніңше, ырғақ ширақ. Тыңдадым — «я слушал», тыңдағым келеді — «хочу послушать». Не отмечайте прослушивание, если аудио не было.",
      "Меніңше marks a personal opinion. Тыңдадым means I listened, while тыңдағым келеді expresses a wish to listen. Do not record a listening achievement without playing actual audio.",
    ),
    words: [
      w(
        "dombra",
        "домбыра",
        "dombyra",
        c("қазақтың ішекті музыкалық аспабы", "домбра", "dombra"),
        c(
          "Домбыраны ұстауға бола ма?",
          "Можно подержать домбру?",
          "May I hold the dombra?",
        ),
      ),
      w(
        "kui",
        "күй",
        "küi",
        c(
          "аспаппен орындалатын музыкалық шығарма",
          "кюй, инструментальная пьеса",
          "kui, an instrumental composition",
        ),
        c(
          "Күйдің атауы қандай?",
          "Как называется кюй?",
          "What is the kui called?",
        ),
      ),
      w(
        "rhythm",
        "ырғақ",
        "yrğaq",
        c("дыбыстардың уақытпен ұйымдасуы", "ритм", "rhythm"),
        c(
          "Ырғақ туралы сұрадым.",
          "Я спросила о ритме.",
          "I asked about the rhythm.",
        ),
      ),
    ],
    dialogue: [
      c(
        "Күйдің атауы қандай?",
        "Как называется кюй?",
        "What is the kui called?",
      ),
      c(
        "Атауын жазып алайын.",
        "Давайте запишу название.",
        "Let me write down its title.",
      ),
      c(
        "Мұнда бір келі алма бар.",
        "Здесь килограмм яблок.",
        "There is a kilogram of apples here.",
      ),
    ],
    model: c(
      "Меніңше, ырғақ ширақ.",
      "По-моему, ритм энергичный.",
      "I think the rhythm is lively.",
    ),
    question: c(
      "Лина аспапты ұстамас бұрын не сұрады? Бір сөзбен жазыңыз.",
      "Что Лина спросила перед тем, как взять инструмент? Одно казахское слово.",
      "What did Lina ask for before holding the instrument? One Kazakh word.",
    ),
    answer: "рұқсат",
    feedback: c(
      "Ол рұқсат сұрады. Бұл жазбаша сұрақ — оқылым; күйдің өзін тыңдау тек нақты аудиомен орындалады.",
      "Она спросила разрешения. Этот вопрос проверяет чтение, а не слушание кюя.",
      "She asked permission. This question checks reading, not whether a kui was heard.",
    ),
    source:
      "https://ich.unesco.org/en/RL/kazakh-traditional-art-of-dombra-kuy-00996",
    review: "pending-review",
  },
  {
    id: "city-library",
    title: c(
      "Қазіргі қала: ортақ кеңістік",
      "Современный город: общее пространство",
      "A modern city: shared space",
    ),
    place: "Қазіргі Қазақстан",
    goal: c(
      "Ортақ кеңістікте көмек сұрап, ұсыныс айту.",
      "Попросить помощь и предложить решение в общем пространстве.",
      "Ask for help and suggest a solution in a shared space.",
    ),
    story: c(
      "Қалалық кітапханада еріктілер шағын тілдік кездесу ұйымдастырды. Лина бос орын іздеп, кезекте тұрған адамнан қай үстелге отыруға болатынын сұрады. Бір қатысушыға тыныш бұрыш, екіншісіне топпен сөйлесу орны қажет болды. Ерікті екеуінің тілегін тыңдап, бөлек аймақтарды көрсетті. Лина өзіне ыңғайлы уақытты жазып, келесі кездесуге ұсыныс қалдырды. Ол ешкімнен телефон нөмірін ашық тізімге жазуды талап етпеді. Қазіргі қаланың тілі мұнда үлкен ғимараттардан емес, күнделікті сыпайы келісімнен көрінді.",
      "В городской библиотеке волонтёры устроили небольшую языковую встречу. Лина искала свободное место и спросила человека в очереди, за какой стол можно сесть. Одному участнику был нужен тихий уголок, другому — место для разговора. Волонтёр выслушал обоих и показал разные зоны. Лина записала удобное время и оставила предложение для следующей встречи. Никого не заставляли писать телефон в открытый список. Современный город проявился здесь в повседневной договорённости, а не в высоте зданий.",
      "Volunteers organise a small language gathering at a city library. Looking for a seat, Lina asks someone in the queue where she may sit. One participant needs a quiet corner; another wants a conversation area. A volunteer listens and points out separate spaces. Lina notes a suitable time and leaves a suggestion for the next meeting. Nobody is required to put a phone number on a public list. Here, a modern city is expressed through everyday considerate agreements rather than tall buildings.",
    ),
    grammar: c(
      "Болады және керек сөздері мүмкіндік пен қажеттілікті ажыратады: мұнда отыруға болады; тыныштық керек. Барлық өтінішті міндетке айналдырмаңыз. Маған қолайлы деген үлгі жеке қажеттілікті білдіреді.",
      "Болады и керек различают возможность и необходимость: мұнда отыруға болады — здесь можно сесть; тыныштық керек — нужна тишина. Маған қолайлы выражает личное удобство, не обязанность для всех.",
      "Болады and керек distinguish permission or possibility from necessity: мұнда отыруға болады means one may sit here; тыныштық керек means quiet is needed. Маған қолайлы describes a personal need, not an obligation for everyone.",
    ),
    words: [
      w(
        "library",
        "кітапхана",
        "kitaphana",
        c("кітап оқып, алуға болатын мекеме", "библиотека", "library"),
        c(
          "Кітапханада кездестік.",
          "Мы встретились в библиотеке.",
          "We met at the library.",
        ),
      ),
      w(
        "queue",
        "кезек",
        "kezek",
        c("бірінен кейін бірі күту тәртібі", "очередь", "queue, turn"),
        c(
          "Мен өз кезегімді күтемін.",
          "Я жду своей очереди.",
          "I am waiting for my turn.",
        ),
      ),
      w(
        "volunteer",
        "ерікті",
        "erikti",
        c("өз қалауымен көмектесетін адам", "волонтёр", "volunteer"),
        c(
          "Ерікті көмек ұсынды.",
          "Волонтёр предложил помощь.",
          "A volunteer offered help.",
        ),
      ),
    ],
    dialogue: [
      c("Мұнда отыруға бола ма?", "Здесь можно сесть?", "May I sit here?"),
      c(
        "Иә, бұл орын бос.",
        "Да, это место свободно.",
        "Yes, this seat is free.",
      ),
      c(
        "Сен міндетті түрде нөміріңді жарияла.",
        "Ты обязан опубликовать свой номер.",
        "You must publish your phone number.",
      ),
    ],
    model: c(
      "Мен өз кезегімді күтемін.",
      "Я жду своей очереди.",
      "I am waiting for my turn.",
    ),
    question: c(
      "Кездесу қайда өтті? «Кітапханада» не «вокзалда» деп жазыңыз.",
      "Где прошла встреча? Напишите кітапханада или вокзалда.",
      "Where was the gathering? Write кітапханада or вокзалда.",
    ),
    answer: "кітапханада",
    feedback: c(
      "Кездесу кітапханада өтті. Қатысушылардың қажеттілігі әртүрлі болғандықтан, бөлек аймақ ұсынылды.",
      "Встреча прошла в библиотеке; разные зоны помогли учесть разные потребности.",
      "The gathering was at the library; separate spaces accommodated different needs.",
    ),
    source: "https://kazakhstan.travel/",
    review: "pending-review",
  },
]);
export type CulturalModule = z.infer<typeof culturalModuleSchema>;
export const culturalVocabulary: Vocab[] = culturalModules.flatMap((m) =>
  m.words.map((word) => ({
    id: word.id,
    kz: word.kz,
    meaningKk: word.meaning.kk,
    en: word.meaning.en,
    ru: word.meaning.ru,
    tr: word.tr,
    pos: "word",
    exKz: word.example.kk,
    exEn: word.example.en,
    exRu: word.example.ru,
    chapter: 7,
  })),
);
// Reuse the existing assessment/SRS/session engine. Text exposure and open tasks
// remain ungraded; there are no fictional audio files or generated listening scores.
export const culturalLessons: Lesson[] = culturalModules.map((m) => {
  const ids = m.words.map((w) => w.id);
  const ex = (id: string, e: Omit<Exercise, "id">): Exercise => ({
    id: `culture-${m.id}-${id}`,
    ...e,
  });
  return {
    id: `culture-${m.id}`,
    chapterId: 7,
    titleEn: m.title.en,
    titleRu: m.title.ru,
    titleKk: m.title.kk,
    objectiveEn: m.goal.en,
    objectiveRu: m.goal.ru,
    objectiveKk: m.goal.kk,
    icon: "compass",
    minutes: 12,
    newVocab: ids,
    exercises: [
      ex("reading", {
        type: "teach",
        vocab: [],
        kz: m.story.kk,
        en: m.story.en,
        ru: m.story.ru,
        kk: m.goal.kk,
        explainKk:
          "Ойдан шығарылған оқу әңгімесі. Тыңдалым емес; аудио бөлек қажет.",
        explainEn:
          "Original fictional reading, not a listening assessment. Independent review pending.",
        explainRu:
          "Оригинальная учебная история, не аудирование. Независимая проверка ожидается.",
      }),
      ...m.words.map((word, i) =>
        ex(`word-${i}`, {
          type: "teach",
          vocab: [word.id],
          kz: word.kz,
          isNew: true,
          explainKk: `${word.meaning.kk}. Мысал: ${word.example.kk}`,
          explainEn: `${word.meaning.en}. Example: ${word.example.en}`,
          explainRu: `${word.meaning.ru}. Пример: ${word.example.ru}`,
        }),
      ),
      ex("grammar", {
        type: "teach",
        vocab: [],
        kz: m.grammar.kk,
        en: m.grammar.en,
        ru: m.grammar.ru,
        explainKk:
          "Алдымен берілген үлгіні қолданыңыз; барлық қосымшаға жалпыламаңыз.",
        explainEn:
          "Use the explicit model first; do not generalise it to every ending.",
        explainRu:
          "Используйте явную модель; не переносите её автоматически на все окончания.",
      }),
      ex("match", {
        type: "match",
        vocab: ids,
        pairs: ids,
        explainKk: "Сөзді контекстегі мағынасымен салыстырыңыз.",
        explainEn: "Match each word to its contextual meaning.",
        explainRu: "Сопоставьте слово с его значением в контексте.",
      }),
      ex("dialogue", {
        type: "dialogue",
        vocab: ids,
        speaker: "Әсел / Лина",
        lineKz: m.dialogue[0].kk,
        lineEn: m.dialogue[0].en,
        lineRu: m.dialogue[0].ru,
        replyOptions: [
          { kz: m.dialogue[1].kk, en: m.dialogue[1].en, ru: m.dialogue[1].ru },
          { kz: m.dialogue[2].kk, en: m.dialogue[2].en, ru: m.dialogue[2].ru },
        ],
        replyAnswer: 0,
        explainKk:
          "Бірінші жауап осы сұрақтың мақсатына сай әрі сыпайы. Екінші жауап контексті елемейді не қысым жасайды.",
        explainEn:
          "The first response addresses this question respectfully. The other ignores the context or applies pressure.",
        explainRu:
          "Первый ответ уместен и уважителен; второй игнорирует контекст или давит на собеседника.",
      }),
      ex("order", {
        type: "tiles",
        vocab: [],
        en: m.model.en,
        ru: m.model.ru,
        kk: "Үлгі сөйлемді ретімен құрастырыңыз.",
        tokens: m.model.kk.split(" "),
        answerTokens: m.model.kk.split(" "),
        explainKk: m.grammar.kk,
        explainEn: m.grammar.en,
        explainRu: m.grammar.ru,
      }),
      ex("understanding", {
        type: "type",
        vocab: [],
        en: m.question.en,
        ru: m.question.ru,
        kk: m.question.kk,
        accepted: [m.answer],
        explainKk: m.feedback.kk,
        explainEn: m.feedback.en,
        explainRu: m.feedback.ru,
      }),
    ],
  };
});
