import type { Locale } from './i18n';

export type Post = {
  slug: string;
  cat: { ar: string; en: string };
  title: { ar: string; en: string };
  excerpt: { ar: string; en: string };
  image: string;
  minutes: number;
  toc: { ar: string[]; en: string[] };
  body: { ar: string[]; en: string[] };
  tip: { ar: string; en: string };
};

/** Short first-draft articles; the client can extend them later. */
export const posts: Post[] = [
  {
    slug: 'real-vs-fake-honey', image: 'honey', minutes: 7,
    cat: { ar: 'العسل', en: 'Honey' },
    title: { ar: 'إزاي تفرّق بين العسل الطبيعي والمغشوش', en: 'How to tell real honey from fake' },
    excerpt: { ar: 'اختبارات بسيطة تعملها في البيت، وإيه اللي ينفع منها وإيه اللي خرافة.', en: 'Simple home tests: which ones work and which are myths.' },
    toc: { ar: ['ليه الموضوع محيّر؟', 'اختبار المية', 'اختبار الإبهام', 'اللي مينفعش تصدقه', 'الخلاصة'], en: ['Why it is confusing', 'The water test', 'The thumb test', 'Myths', 'Summary'] },
    body: { ar: ["العسل الطبيعي بيختلف في لونه وقوامه حسب الزهرة والموسم. عسل البرسيم فاتح وخفيف، والسدر غامق وتقيل. فمفيش شكل واحد تقيس عليه، وده اللي بيخلي الناس تتلخبط.", "بيقولوا لو نقطة العسل نزلت في كوباية مية ومدابتش يبقى طبيعي. الحقيقة إن العسل المغشوش بالشربات التقيل بيعمل نفس الحركة. الاختبار ده بيطمنك شوية، بس مبيأكدش حاجة.", "تحط نقطة على صباعك وتشوف هتسيح ولا لأ. ده بيقيس كثافة العسل بس، والكثافة بتتغير مع الحرارة ونسبة الرطوبة. عسل طبيعي خفيف ممكن يسيح، ومغشوش تقيل ممكن يثبت.", "إن العسل اللي بيجمد يبقى مغشوش. بالعكس، معظم العسل الطبيعي بيجمد في البرد، وده شيء طبيعي جدًا. كمان مش صحيح إن الطبيعي لازم يولّع لو قربت منه كبريت.", "الطريقة الأكيدة الوحيدة هي تحليل المعمل. غير كده، اشتري من حد تعرف هو بيجيب العسل منين، واسأله عن المنحل والموسم. ودي بالظبط الطريقة اللي إحنا بنشتغل بيها."], en: ["Natural honey varies in colour and texture with the flower and the season. Clover honey is pale and runny, sidr is dark and thick. There is no single look to compare against, which is why people get confused.", "The claim: a drop that sinks in water without dissolving is real. In practice, honey cut with heavy syrup does the same. It can reassure you a little, but it proves nothing.", "Put a drop on your thumb and see if it runs. That only measures thickness, and thickness changes with temperature and moisture. Thin real honey can run, thick fake honey can stay put.", "That honey which crystallises must be fake. The opposite is true: most natural honey crystallises in the cold. Nor does real honey need to burn when you hold a match to it.", "The only sure method is a lab test. Otherwise, buy from someone who can tell you where the honey came from, which apiary and which season. That is exactly how we work."] },
    tip: { ar: "لو العسل جمد، حط البرطمان في مية دافية مش سخنة، وقلّبه. الحرارة العالية بتبوّظ طعمه.", en: "If your honey crystallises, stand the jar in warm, not hot, water and stir. High heat spoils the flavour." },
  },
  {
    slug: 'saudi-dates-guide', image: 'dates', minutes: 5,
    cat: { ar: 'التمر', en: 'Dates' },
    title: { ar: 'أنواع التمر السعودي وإمتى تاكل كل نوع', en: 'Saudi dates and when to eat each' },
    excerpt: { ar: 'عجوة، سكري، صفاوي، صقعي، مفتل. الفرق في الطعم والقوام.', en: 'Ajwa, Sukkari, Safawi, Saqei, Mufattal: taste and texture.' },
    toc: { ar: ['العجوة', 'السكري', 'الصفاوي', 'الصقعي', 'المفتل'], en: ['Ajwa', 'Sukkari', 'Safawi', 'Saqei', 'Mufattal'] },
    body: { ar: ["غامقة وناعمة وطعمها هادي، ومش مسكّرة أوي. أحلى حاجة معاها القهوة العربي، وكتير بياكلوها الصبح على الريق.", "بيدوب في البق وحلاوته عالية، زي اسمه. الرطب منه طري جدًا، فاحفظه في التلاجة. مناسب للضيافة وللحلويات.", "طويل وغامق، وحلاوته معتدلة. قوامه متماسك شوية، فبيستحمل الشيل والسفر، ومناسب للعلب والهدايا.", "نصه ناشف ونصه طري، وفيه قرمشة خفيفة. لو مش بتحب التمر المسكّر أوي، الصقعي هيعجبك.", "شكله مفتول وقوامه متماسك وطعمه غني. بيتاكل لوحده، أو مع المكسرات، وبيعيش فترة طويلة."], en: ["Dark, smooth and gently sweet. It is best with Arabic coffee, and many people eat it first thing in the morning.", "It melts in the mouth and is very sweet, as the name says. The rutab kind is very soft, so keep it in the fridge. Great for guests and desserts.", "Long, dark and moderately sweet. Its firm texture travels well, which makes it a good pick for boxes and gifts.", "Half dry, half soft, with a slight crunch. If you find most dates too sweet, you will like Saqei.", "Twisted in shape, firm and rich. Eat it on its own or with nuts. It keeps for a long time."] },
    tip: { ar: "لو مش عارف تبدأ بإيه، خد علبة صغيرة من كذا نوع في صندوق واحد، ودوق بنفسك.", en: "Not sure where to start? Put small jars of several kinds in one box and taste for yourself." },
  },
  {
    slug: 'virgin-vs-extra-virgin', image: 'oil', minutes: 4,
    cat: { ar: 'الزيت', en: 'Olive oil' },
    title: { ar: 'زيت بكر ولا بكر ممتاز؟ الفرق ببساطة', en: 'Virgin or extra virgin? Simply explained' },
    excerpt: { ar: 'الفرق في العصر والطعم والاستخدام في المطبخ.', en: 'Pressing, taste and how to cook with each.' },
    toc: { ar: ['العصرة', 'الطعم', 'في المطبخ'], en: ['Pressing', 'Taste', 'In the kitchen'] },
    body: { ar: ["الاتنين معصورين على البارد من غير كيماويات. الفرق إن البكر الممتاز بيتعصر من زيتون سليم وطازة، وحموضته أقل من ٠٫٨٪. البكر حموضته أعلى شوية.", "البكر الممتاز طعمه أخضر وفيه حرقة خفيفة في آخر البق، ودي علامة إن الزيت طازة. البكر طعمه أهدى.", "البكر الممتاز للسلطة والغمس والأكل من غير طبخ، علشان طعمه يبان. البكر للطبخ اليومي والتسبيك."], en: ["Both are cold-pressed without chemicals. Extra virgin comes from sound, fresh olives and has acidity under 0.8%. Virgin is slightly higher.", "Extra virgin tastes green with a light peppery finish, a sign of freshness. Virgin is milder.", "Use extra virgin raw, on salads and for dipping, where you can taste it. Use virgin for everyday cooking."] },
    tip: { ar: "احفظ الزيت في مكان ضلمة وبعيد عن البوتاجاز. الضوء والحرارة أكبر عدوين ليه.", en: "Keep oil somewhere dark and away from the stove. Light and heat are its worst enemies." },
  },
  {
    slug: 'a-day-in-siwa', image: 'house', minutes: 6,
    cat: { ar: 'حكايات سيوة', en: 'Siwa stories' },
    title: { ar: 'يوم في سيوة: من النخلة للعلبة', en: 'A day in Siwa: from palm to box' },
    excerpt: { ar: 'بيوت الكرشيف، والنخل، وإزاي الحصاد بيتم.', en: 'Kershef houses, palms and the harvest.' },
    toc: { ar: ['الصبح في الواحة', 'الحصاد', 'الفرز'], en: ['Morning in the oasis', 'Harvest', 'Sorting'] },
    body: { ar: ["اليوم بيبدأ بدري قبل الحر. البيوت من الكرشيف، طين وملح، بتفضل باردة جوه حتى في عز الصيف.", "في موسم الحصاد الشباب بيطلعوا النخل ويقطعوا السباطات، والعيلة كلها تحت بتلم وتنقّي.", "الفرز بيتم على الأرض في الضل. الحبة الحلوة تروح ناحية، والمعيوبة ناحية تانية. ومن هنا إحنا بنختار."], en: ["The day starts early, before the heat. Houses are built of kershef, mud and salt, and stay cool inside even in high summer.", "At harvest the young men climb the palms and cut the bunches while the whole family gathers and sorts below.", "Sorting happens on the ground in the shade: the good dates on one side, the damaged on the other. That is where we choose."] },
    tip: { ar: "لو زرت سيوة، جرّب التمر وهو لسه طالع من النخلة. طعمه حاجة تانية.", en: "If you visit Siwa, taste a date straight off the palm. It is something else." },
  },
  {
    slug: 'bedouin-tea-with-dates', image: 'guide-tea', minutes: 3,
    cat: { ar: 'وصفات', en: 'Recipes' },
    title: { ar: 'شاي بالتمر: طريقة البدو', en: 'Bedouin tea with dates' },
    excerpt: { ar: 'وصفة بسيطة من القعدة البدوي.', en: 'A simple recipe from the Bedouin majlis.' },
    toc: { ar: ['المكونات', 'الطريقة'], en: ['Ingredients', 'Method'] },
    body: { ar: ["شاي أسود، وميرمية أو حبق ناشف، وسكر على مزاجك، و٣ أو ٤ تمرات لكل كوباية.", "اغلي المية مع الشاي على نار هادية، وزوّد الميرمية آخر دقيقة. صب في كوبايات صغيرة، وكُل التمر مع كل شفطة بدل السكر."], en: ["Black tea, dried sage or basil, sugar to taste, and 3 or 4 dates per glass.", "Simmer the water with the tea, add the sage in the last minute. Pour into small glasses and eat a date with each sip instead of sugar."] },
    tip: { ar: "التمر السيوي أحلى حاجة مع الشاي ده، علشان حلاوته مش تقيلة.", en: "Siwi dates suit this tea best because their sweetness is light." },
  },
  {
    slug: 'storing-dates', image: 'dates', minutes: 4,
    cat: { ar: 'التمر', en: 'Dates' },
    title: { ar: 'إزاي تحفظ التمر طول السنة', en: 'How to keep dates all year' },
    excerpt: { ar: 'التلاجة ولا الفريزر؟ وإمتى التمر يبوظ.', en: 'Fridge or freezer, and when dates go off.' },
    toc: { ar: ['في الدولاب', 'في التلاجة', 'في الفريزر'], en: ['Pantry', 'Fridge', 'Freezer'] },
    body: { ar: ["التمر الناشف والنص ناشف بيعيش شهرين لـ ٣ في علبة مقفولة، في مكان بارد وبعيد عن الشمس.", "الرطب والتمر الطري محتاجين تلاجة. في علبة مقفولة بيعيشوا لحد ٦ شهور من غير ما يتغيروا.", "الفريزر بيحفظ التمر سنة كاملة. طلّع اللي هتاكله قبلها بساعة، وهيرجع زي ما كان."], en: ["Dry and semi-dry dates keep 2 to 3 months in a sealed box somewhere cool and out of the sun.", "Rutab and soft dates need the fridge. In a sealed box they keep up to 6 months.", "The freezer keeps dates for a full year. Take out what you need an hour before and it comes back as it was."] },
    tip: { ar: "لو لقيت نقط بيضا على التمر، ده غالبًا سكر طلع على الوش، مش عفن.", en: "White specks on dates are usually sugar coming to the surface, not mould." },
  },
];

export const postBySlug = (s: string) => posts.find((p) => p.slug === s);
export const pickL = <T,>(v: { ar: T; en: T }, l: Locale) => v[l];
