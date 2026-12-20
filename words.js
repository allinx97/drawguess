// Draw & Guess: everything you may want to change is in this one file.
//
// 1) GROUPS: how categories are grouped in the room screen.
// 2) CATEGORIES: every category. To add one: add a line here (key, English name, Arabic name, group),
//    then add its words in WORDS at the bottom with the same key. Up to ~50 categories works fine.
//    Order here = order on screen. "custom: true" means the drawer types their own word.
// 3) ROOM_SETTINGS: the settings the host sees when creating a room. To add one, copy an existing block.
//    Types: "seg" (buttons to pick one), "step" (− number +), "time" (slider + unlimited), "cats" (category picker).
//    The game reads a setting by its key; new settings appear on screen automatically.
// 4) WORDS: one word per line, English|Arabic, in 3 levels: [easy (kids), medium (everyone knows), hard (experts)].

export const GROUPS = {
  everyday: ['Everyday', 'يوميات'],
  world:    ['Places & world', 'أماكن وعالم'],
  fun:      ['Movies & sports', 'أفلام ورياضة'],
  stars:    ['Stars', 'نجوم'],
  other:    ['Your own', 'من عندك']
};

export const CATEGORIES = {
  animals:   { name: ['Animals', 'حيوانات'],             group: 'everyday' },
  food:      { name: ['Food', 'طعام'],                   group: 'everyday' },
  objects:   { name: ['Objects', 'أشياء'],               group: 'everyday' },
  places:    { name: ['Places', 'أماكن'],                group: 'world' },
  countries: { name: ['Countries', 'دول'],               group: 'world' },
  movies:    { name: ['Movies & cartoons', 'أفلام وكرتون'], group: 'fun' },
  sports:    { name: ['Sports', 'رياضة'],                group: 'fun' },
  actors_w:  { name: ['Hollywood stars', 'نجوم هوليوود'], group: 'stars' },
  actors_a:  { name: ['Arab actors', 'ممثلون عرب'],      group: 'stars' },
  singers_w: { name: ['Western singers', 'مطربون عالميون'], group: 'stars' },
  singers_a: { name: ['Arab singers', 'مطربون عرب'],     group: 'stars' },
  custom:    { name: ['Custom', 'كلمات خاصة'],           group: 'other', custom: true }
};

export const ROOM_SETTINGS = [
  { key: 'pub', type: 'seg', label: ['Room type', 'نوع الغرفة'], default: false, options: [
      { value: false, name: ['Private', 'خاصة'], note: ['Only people with the code or link can join.', 'فقط من لديه الرمز أو الرابط يستطيع الانضمام.'] },
      { value: true,  name: ['Public', 'عامة'],  note: ['Anyone can land here with Quick play. During a game, you approve who joins.', 'أي شخص يستطيع الدخول عبر اللعب السريع. أثناء اللعب، أنت توافق على من ينضم.'] } ] },
  { key: 'diff', type: 'seg', label: ['Difficulty', 'الصعوبة'], default: 'medium', options: [
      { value: 'easy',   name: ['Easy', 'سهل'],     note: ['Simple words for kids.', 'كلمات بسيطة للأطفال.'] },
      { value: 'medium', name: ['Medium', 'متوسط'], note: ['Famous things everyone knows.', 'أشياء مشهورة يعرفها الجميع.'] },
      { value: 'hard',   name: ['Hard', 'صعب'],     note: ['Tough words for expert players.', 'كلمات صعبة للمحترفين.'] } ] },
  { key: 'lang', type: 'seg', label: ['Word language', 'لغة الكلمات'], default: 'app', options: [
      { value: 'en', name: ['English', 'English'] },
      { value: 'ar', name: ['العربية', 'العربية'] } ] },
  { key: 'cats', type: 'cats', label: ['Categories', 'الفئات'], default: ['animals', 'food', 'objects'] },
  { key: 'time', type: 'time', label: ['Time per turn', 'وقت كل دور'], default: 80, min: 30, max: 120, step: 10 },
  { key: 'turns', type: 'step', label: ['Turns per player', 'عدد الأدوار لكل لاعب'], default: 2, min: 1, max: 10 }
];

// 5) LEVEL_TITLES: one title per 10 levels (levels 1–9, 10–19, … 90–99, 100).
//    Each line: English title, Arabic title, English description, Arabic description.
export const LEVEL_TITLES = [
  ['Scribbler', 'رسّام على طاولة مدرسة',
   'You draw on everything, even your school desk. Every artist starts here!',
   'ترسم على أي شي، حتى طاولة المدرسة. كل الرسّامين بدوا من هني!'],          // 1–9
  ['Doodler', 'رسّام على محوّل',
   'Your art is out on the street now, on the electric boxes. People are starting to notice.',
   'رسمك طلع للشارع وصار على المحوّلات. الناس بدت تنتبه لك.'],               // 10–19
  ['Sketcher', 'رسّام مشهور',
   'People know your name now, and your drawings get shared everywhere.',
   'الناس صارت تعرف اسمك، ورسماتك تنتشر بكل مكان.'],                        // 20–29
  ['Artist', 'رسّام يسوي دعايات',
   'Shops pay you to paint their ads. Your drawing makes money now!',
   'المحلات تدفع لك عشان ترسم دعاياتهم. رسمك صار يجيب فلوس!'],               // 30–39
  ['Painter', 'رسّام وعنده متحف',
   'You have your own museum, full of your paintings.',
   'صار عندك متحف خاص فيك، مليان بلوحاتك.'],                                // 40–49
  ['Master', 'رسّام يوقّع للمعجبين',
   'Fans line up just to get your autograph.',
   'المعجبين واقفين طابور ينتظرون توقيعك.'],                                // 50–59
  ['Legend', 'أسطورة خالدة',
   'Your name will live forever in the world of art.',
   'اسمك بيبقى للأبد في عالم الرسم.'],                                      // 60–69
  ['Master Thief', 'لص محترف',
   'You can copy any famous painting perfectly. Even museums can\'t tell the difference!',
   'صرت تقلّد أي لوحة مشهورة بالضبط، حتى المتاحف ما تفرّق!'],                // 70–79
  ['Leonardo da Vinci', 'ليوناردو دافنشي',
   'The Mona Lisa smiles at you just because you walked past her.',
   'الموناليزا تبتسم لك وأنت بس تمر جدامها.'],                                   // 80–89
  ['Van Gogh', 'فان غوخ',
   'Your paintings sell for millions, and you still say "meh, just scribbles".',
   'لوحاتك تنباع بالملايين، وأنت للحين تقول "عادي، شخابيط".'],                              // 90–99
  ['Picasso', 'بيكاسو',
   'Nose on top, eyes at the bottom, and you call it art… and they believe you! You beat the game.',
   'خشمك فوق وعيونك تحت وتسميها فن… وصدقوك! ختمت اللعبة.']                   // 100
];

// 6) BAD_WORDS: hidden as *** in room chat and messages, and not allowed in usernames.
//    Add one word per item. Spelling variants (ة/ه, أ/ا, ى/ي) are matched automatically.
export const BAD_WORDS = [
  'fuck','fucker','fucking','motherfucker','shit','bullshit','bitch','bastard','asshole','dick','pussy','cunt',
  'whore','slut','nigger','nigga','faggot','fag','retard','wanker','twat','porn','sex','dildo','penis','vagina',
  'شرموط','شرموطة','قحبة','قحبه','منيوك','منيوكة','نيك','نياك','زب','كس','كسمك','كس امك','طيز','عرص','معرص','خول',
  'ديوث','لوطي','زق','خرا','خره','حقير','يلعن','ملعون','تفو','سكس','شاذ','زاني','زانية','لعنة'
];

// 7) RESERVED_NAMES: usernames nobody can create (the real admin account is made by the owner in Firebase).
export const RESERVED_NAMES = ['admin','administrator','moderator','mod','support','staff','drawguess',
  'ادمن','الادمن','أدمن','مشرف','المشرف','الادارة','الإدارة','ادارة','إدارة','الدعم','دعم'];

// 8) REACTIONS: the big word that pops up when a drawing turn ends. [English, Arabic]. One is picked at random.
export const REACTIONS = {
  good: [['Great job!','كفو!'],['Nice one!','عاش!'],['Nailed it!','وحش!'],['Bravo!','يا سلام!'],['Awesome!','فنان!'],['What a guess!','تخمين أسطوري!']],
  bad:  [['Hard luck!','هاردلك!'],['So close!','قريب!'],['Next time!','المرة الجاية!'],['Oh no!','أفا!'],['Never mind!','ولا يهمك!'],['Bad luck!','حظ أوفر!']]
};

export const WORDS = {
animals: [`
Cat|قطة
Dog|كلب
Fish|سمكة
Bird|طائر
Horse|حصان
Cow|بقرة
Sheep|خروف
Goat|ماعز
Chicken|دجاجة
Duck|بطة
Rabbit|أرنب
Mouse|فأر
Lion|أسد
Tiger|نمر
Elephant|فيل
Giraffe|زرافة
Monkey|قرد
Bear|دب
Snake|ثعبان
Frog|ضفدع
Turtle|سلحفاة
Butterfly|فراشة
Bee|نحلة
Ant|نملة
Spider|عنكبوت
Camel|جمل
Zebra|حمار وحشي
Donkey|حمار
Owl|بومة
Penguin|بطريق
Dolphin|دولفين
Whale|حوت
Shark|قرش
Crab|سلطعون
Octopus|أخطبوط
Snail|حلزون
Worm|دودة
Fox|ثعلب
Wolf|ذئب
Deer|غزال
Crocodile|تمساح
Parrot|ببغاء
Puppy|جرو
Ladybug|دعسوقة
Squirrel|سنجاب
Hippo|فرس النهر
Kangaroo|كنغر
Panda|باندا
Koala|كوالا
Rooster|ديك
Peacock|طاووس
Starfish|نجم البحر
Jellyfish|قنديل البحر
Bat|خفاش
Eagle|نسر
Pigeon|حمامة
Fly|ذبابة
Mosquito|بعوضة
Chick|كتكوت
Pig|خنزير
Goat kid|جدي
Kitten|هريرة
Baby elephant|فيل صغير
`,`
Cheetah|فهد
Leopard|نمر مرقط
Gorilla|غوريلا
Rhino|وحيد القرن
Hedgehog|قنفذ
Ostrich|نعامة
Flamingo|فلامنغو
Swan|بجعة
Seal|فقمة
Walrus|فظ
Polar bear|دب قطبي
Falcon|صقر
Crow|غراب
Sparrow|عصفور
Seagull|نورس
Pelican|بجع
Turkey|ديك رومي
Goose|إوزة
Lizard|سحلية
Scorpion|عقرب
Cockroach|صرصور
Grasshopper|جرادة
Caterpillar|يرقة
Dragonfly|يعسوب
Beetle|خنفساء
Moth|عثة
Lobster|كركند
Shrimp|روبيان
Oyster|محار
Seahorse|حصان البحر
Squid|حبار
Stingray|لخمة
Eel|ثعبان البحر
Salmon|سلمون
Tuna|تونة
Goldfish|سمكة ذهبية
Hamster|هامستر
Raccoon|راكون
Skunk|ظربان
Beaver|قندس
Otter|قضاعة
Moose|موظ
Bison|بيسون
Buffalo|جاموس
Llama|لاما
Gazelle|ظبي
Hyena|ضبع
Jaguar|جاكوار
Black panther|فهد أسود
Sloth|كسلان
Chameleon|حرباء
Iguana|إغوانا
Cobra|كوبرا
Python|أصلة
Alligator|قاطور
Mule|بغل
Pony|مهر
Lamb|حمل
Calf|عجل
Bull|ثور
Reindeer|رنة
Woodpecker|نقار الخشب
Hummingbird|طائر الطنان
Stork|لقلق
Canary|كناري
Toucan|طوقان
Firefly|يراعة
Mole|خلد
Rat|جرذ
Badger|غرير
Armadillo|مدرع
Platypus|خلد الماء
Sea lion|أسد البحر
Hoopoe|هدهد
Dove|يمامة
Crane|طائر الكركي
Tilapia|سمك البلطي
Grouper|هامور
Zubaidi fish|زبيدي
Arabian horse|حصان عربي
Arabian oryx|المها العربي
`,`
Anteater|آكل النمل
Porcupine|شيهم
Narwhal|كركدن البحر
Lynx|وشق
Meerkat|سرقاط
Mongoose|نمس
Wombat|ومبت
Tapir|تابير
Okapi|أوكابي
Orangutan|إنسان الغاب
Chimpanzee|شمبانزي
Baboon|بابون
Lemur|ليمور
Jackal|ابن آوى
Coyote|قيوط
Oryx|المها
Ibex|وعل
Albatross|قطرس
Kingfisher|رفراف
Heron|مالك الحزين
Pheasant|تدرج
Quail|سمان
Emu|إيمو
Kiwi bird|طائر الكيوي
Puffin|البفن
Cuckoo|وقواق
Magpie|عقعق
Hornet|دبور
Wasp|زنبور
Termite|نمل أبيض
Centipede|أم أربعة وأربعين
Tick|قراد
Flea|برغوث
Leech|علقة
Slug|بزاق
Coral|مرجان
Sea urchin|قنفذ البحر
Clownfish|سمكة المهرج
Swordfish|أبو سيف
Pufferfish|السمكة المنتفخة
Hammerhead shark|القرش رأس المطرقة
Orca|الحوت القاتل
Manatee|خروف البحر
Sea turtle|سلحفاة بحرية
Komodo dragon|تنين كومودو
Gecko|وزغ
Salamander|سمندل
Tadpole|شرغوف
Warthog|خنزير الثآليل
Wildebeest|حيوان النو
Bulbul|بلبل
Nightingale|عندليب
Ferret|ابن مقرض
Chinchilla|شنشيلة
Snow leopard|نمر الثلوج
Weasel|ابن عرس
Vulture|نسر أقرع
Bumblebee|نحلة طنانة
Mantis|فرس النبي
Antelope|ظبي أفريقي
`],

food: [`
Apple|تفاحة
Banana|موز
Orange|برتقال
Grapes|عنب
Watermelon|بطيخ
Strawberry|فراولة
Lemon|ليمون
Pineapple|أناناس
Mango|مانجو
Cherry|كرز
Pear|كمثرى
Peach|خوخ
Carrot|جزر
Tomato|طماطم
Potato|بطاطس
Corn|ذرة
Cucumber|خيار
Onion|بصل
Egg|بيضة
Bread|خبز
Cheese|جبن
Milk|حليب
Rice|أرز
Pizza|بيتزا
Burger|برجر
Sandwich|ساندويتش
French fries|بطاطس مقلية
Hot dog|هوت دوغ
Ice cream|آيس كريم
Cake|كعكة
Cookie|كوكيز
Candy|حلوى
Chocolate|شوكولاتة
Donut|دونات
Popcorn|فشار
Juice|عصير
Water|ماء
Tea|شاي
Coffee|قهوة
Honey|عسل
Soup|شوربة
Salad|سلطة
Chicken|دجاج
Pancakes|بان كيك
Spaghetti|سباغيتي
Lollipop|مصاصة
Cupcake|كب كيك
Dates|تمر
Coconut|جوز الهند
Peanut|فول سوداني
Butter|زبدة
Jam|مربى
Cereal|حبوب الإفطار
Yogurt|زبادي
Sausage|نقانق
Birthday cake|كعكة عيد ميلاد
Kiwi|كيوي
Avocado|أفوكادو
Broccoli|بروكلي
`,`
Shawarma|شاورما
Falafel|فلافل
Hummus|حمص
Kebab|كباب
Machboos|مجبوس
Kabsa|كبسة
Biryani|برياني
Sushi|سوشي
Taco|تاكو
Burrito|بوريتو
Noodles|نودلز
Lasagna|لازانيا
Steak|ستيك
Omelette|أومليت
Croissant|كرواسون
Waffle|وافل
Muffin|مافن
Pie|فطيرة
Brownie|براوني
Cheesecake|تشيز كيك
Milkshake|ميلك شيك
Smoothie|سموذي
Lemonade|ليموناضة
Soda|مشروب غازي
Pomegranate|رمان
Fig|تين
Olive|زيتون
Garlic|ثوم
Bell pepper|فلفل رومي
Chili pepper|فلفل حار
Eggplant|باذنجان
Zucchini|كوسا
Cabbage|ملفوف
Lettuce|خس
Spinach|سبانخ
Mushroom|فطر
Peas|بازلاء
Beans|فاصوليا
Lentils|عدس
Pumpkin|يقطين
Beetroot|شمندر
Radish|فجل
Plum|برقوق
Apricot|مشمش
Blueberry|توت أزرق
Raspberry|توت العليق
Melon|شمام
Papaya|بابايا
Grapefruit|جريب فروت
Almond|لوز
Pistachio|فستق
Walnut|جوز
Cashew|كاجو
Bagel|بيغل
Toast|توست
Pretzel|بريتزل
Nachos|ناتشوز
Fried chicken|دجاج مقلي
Nuggets|ناغتس
Meatballs|كرات اللحم
Grilled fish|سمك مشوي
Shrimp|روبيان
Kunafa|كنافة
Baklava|بقلاوة
Luqaimat|لقيمات
Basbousa|بسبوسة
Umm Ali|أم علي
Maamoul|معمول
Mandi|مندي
Mansaf|منسف
Tabbouleh|تبولة
Fattoush|فتوش
Manakish|مناقيش
Samosa|سمبوسة
Harees|هريس
Jelly|جيلي
Cotton candy|غزل البنات
Marshmallow|مارشملو
Chewing gum|علكة
Caramel|كراميل
Hot chocolate|شوكولاتة ساخنة
Karak tea|شاي كرك
`,`
Quinoa|كينوا
Tofu|توفو
Kimchi|كيمتشي
Ramen|رامن
Dim sum|ديم سم
Paella|باييا
Risotto|ريزوتو
Ravioli|رافيولي
Fondue|فوندو
Crepe|كريب
Macaron|ماكرون
Tiramisu|تيراميسو
Pudding|بودينغ
Custard|كاسترد
Souffle|سوفليه
Guacamole|غواكامولي
Ketchup|كاتشب
Mayonnaise|مايونيز
Mustard|خردل
Vinegar|خل
Salt|ملح
Sugar|سكر
Flour|طحين
Cinnamon|قرفة
Saffron|زعفران
Cardamom|هيل
Mint|نعناع
Parsley|بقدونس
Ginger|زنجبيل
Turmeric|كركم
Asparagus|هليون
Artichoke|خرشوف
Okra|بامية
Celery|كرفس
Leek|كراث
Cauliflower|قرنبيط
Sweet potato|بطاطا حلوة
Dragon fruit|فاكهة التنين
Lychee|ليتشي
Passion fruit|فاكهة العاطفة
Guava|جوافة
Persimmon|كاكا
Mulberry|توت
Chestnut|كستناء
Hazelnut|بندق
Sunflower seeds|بذور دوار الشمس
Molokhia|ملوخية
Mujaddara|مجدرة
Shakshuka|شكشوكة
Foul|فول مدمس
Kibbeh|كبة
Stuffed grape leaves|ورق عنب
Thareed|ثريد
Jareesh|جريش
Muhammar|محمر
Balaleet|بلاليط
Gers ogaily|قرص عقيلي
Omani halwa|حلوى عمانية
Qatayef|قطايف
Muhallabia|مهلبية
Sahlab|سحلب
Laban|لبن
Croquette|كروكيت
Spring rolls|سبرينغ رولز
Club sandwich|كلوب ساندويتش
Caesar salad|سلطة سيزر
Lamb chops|ريش غنم
Mixed grill|مشاوي مشكلة
Molten cake|كيكة البركان
Churros|تشوروز
`],

objects: [`
Chair|كرسي
Table|طاولة
Bed|سرير
Door|باب
Window|نافذة
Lamp|مصباح
Clock|ساعة
Phone|هاتف
Book|كتاب
Pencil|قلم رصاص
Pen|قلم
Scissors|مقص
Key|مفتاح
Ball|كرة
Balloon|بالون
Hat|قبعة
Shoe|حذاء
Sock|جورب
Shirt|قميص
Glasses|نظارة
Umbrella|مظلة
Cup|كوب
Spoon|ملعقة
Fork|شوكة
Knife|سكين
Plate|صحن
Bottle|زجاجة
Bag|حقيبة
Box|صندوق
Television|تلفاز
Car|سيارة
Bus|حافلة
Bicycle|دراجة
Airplane|طائرة
Boat|قارب
Train|قطار
Kite|طائرة ورقية
Teddy bear|دبدوب
Doll|دمية
Toothbrush|فرشاة أسنان
Comb|مشط
Soap|صابون
Towel|منشفة
Candle|شمعة
Gift|هدية
Star|نجمة
Moon|قمر
Sun|شمس
Cloud|غيمة
Rainbow|قوس قزح
Tree|شجرة
Flower|زهرة
House|بيت
Crown|تاج
Ring|خاتم
Bell|جرس
Drum|طبل
Guitar|غيتار
Computer|كمبيوتر
Camera|كاميرا
Ladder|سلم
Fan|مروحة
Mirror|مرآة
Pillow|وسادة
Backpack|حقيبة ظهر
Crayon|قلم تلوين
Rocket|صاروخ
Heart|قلب
Snowman|رجل الثلج
Spoon and fork|ملعقة وشوكة
`,`
Laptop|لابتوب
Tablet|جهاز لوحي
Headphones|سماعات
Keyboard|لوحة مفاتيح
Remote control|ريموت
Microwave|ميكروويف
Fridge|ثلاجة
Oven|فرن
Kettle|غلاية
Blender|خلاط
Toaster|محمصة
Washing machine|غسالة
Vacuum cleaner|مكنسة كهربائية
Iron|مكواة
Hair dryer|مجفف شعر
Sofa|كنبة
Carpet|سجادة
Curtain|ستارة
Wardrobe|خزانة ملابس
Bookshelf|رف كتب
Bathtub|حوض استحمام
Shower|دش
Toilet|مرحاض
Sink|مغسلة
Faucet|حنفية
Bucket|دلو
Broom|مكنسة
Mop|ممسحة
Trash can|سلة مهملات
Hammer|مطرقة
Screwdriver|مفك
Saw|منشار
Nail|مسمار
Wrench|مفتاح ربط
Drill|مثقاب
Flashlight|كشاف
Battery|بطارية
Light bulb|لمبة
Plug|قابس
Magnet|مغناطيس
Compass|بوصلة
Map|خريطة
Globe|كرة أرضية
Calendar|تقويم
Envelope|ظرف
Stamp|طابع
Wallet|محفظة
Coin|عملة معدنية
Watch|ساعة يد
Necklace|قلادة
Earrings|أقراط
Bracelet|سوار
Perfume|عطر
Lipstick|أحمر شفاه
Tie|ربطة عنق
Belt|حزام
Scarf|وشاح
Gloves|قفازات
Jacket|سترة
Dress|فستان
Boots|جزمة
Sandals|صندل
Slippers|شبشب
Pajamas|بيجاما
Ghutra|غترة
Dishdasha|دشداشة
Abaya|عباية
Bisht|بشت
Agal|عقال
Tent|خيمة
Swing|أرجوحة
Slide|زحليقة
Skateboard|لوح تزلج
Scooter|سكوتر
Motorcycle|دراجة نارية
Truck|شاحنة
Ambulance|سيارة إسعاف
Fire truck|سيارة إطفاء
Police car|سيارة شرطة
Taxi|تاكسي
Helicopter|هليكوبتر
Submarine|غواصة
Ship|سفينة
Tractor|جرار
Traffic light|إشارة مرور
Anchor|مرساة
Microphone|ميكروفون
Piano|بيانو
Violin|كمان
Trumpet|بوق
Flute|ناي
Oud|عود
Dice|نرد
Puzzle|أحجية
Chessboard|رقعة شطرنج
Playing cards|ورق لعب
Paintbrush|فرشاة رسم
Eraser|ممحاة
Ruler|مسطرة
Stapler|دباسة
Glue|صمغ
Notebook|دفتر
Calculator|آلة حاسبة
Paperclip|مشبك ورق
Lock|قفل
Chain|سلسلة
Rope|حبل
Bench|مقعد
Fence|سياج
Mailbox|صندوق بريد
Sword|سيف
Shield|درع
Bow and arrow|قوس وسهم
Telescope|تلسكوب
Microscope|مجهر
Hourglass|ساعة رملية
Lantern|فانوس
Incense burner|مبخرة
Dallah|دلة
Prayer rug|سجادة صلاة
Prayer beads|مسبحة
Robot|روبوت
Air conditioner|مكيف
`,`
Thermometer|ميزان حرارة
Stethoscope|سماعة طبيب
Syringe|حقنة
Bandage|ضمادة
Crutches|عكازات
Wheelchair|كرسي متحرك
Parachute|مظلة هبوط
Hot air balloon|منطاد
Windmill|طاحونة هواء
Satellite|قمر صناعي
Typewriter|آلة كاتبة
Gramophone|غرامافون
Cassette tape|شريط كاسيت
Joystick|عصا التحكم
Router|راوتر
USB flash drive|فلاشة
Charger|شاحن
Printer|طابعة
Projector|بروجكتور
Drone|درون
Smartwatch|ساعة ذكية
Vending machine|آلة بيع
Escalator|سلم متحرك
Elevator|مصعد
Doorbell|جرس الباب
Chandelier|ثريا
Fireplace|مدفأة
Sewing machine|ماكينة خياطة
Needle|إبرة
Thread|خيط
Thimble|كشتبان
Easel|حامل لوحات
Paint palette|لوحة ألوان
Chisel|إزميل
Shovel|مجرفة
Rake|مدمة
Wheelbarrow|عربة يد
Watering can|مرشة
Lawn mower|جزازة عشب
Axe|فأس
Pickaxe|معول
Handcuffs|أصفاد
Magnifying glass|عدسة مكبرة
Binoculars|منظار
Harp|قيثارة
Saxophone|ساكسفون
Accordion|أكورديون
Xylophone|إكسيليفون
Tambourine|دف
Abacus|معداد
Protractor|منقلة
Funnel|قمع
Ladle|مغرفة
Whisk|مضرب بيض
Rolling pin|شوبك
Grater|مبشرة
Colander|مصفاة
Teapot|إبريق شاي
Thermos|ترمس
Mortar and pestle|هاون
Hanger|علاقة ملابس
Zipper|سحاب
Button|زر
Safety pin|دبوس أمان
Shoelace|رباط حذاء
Snorkel|أنبوب تنفس
Flippers|زعانف
Life jacket|سترة نجاة
Sled|مزلجة
Boomerang|بوميرانغ
Yo-yo|يويو
Rubik's cube|مكعب روبيك
Spinning top|خذروف
Piggy bank|حصالة
Treasure chest|صندوق كنز
Scroll|مخطوطة
Quill|ريشة كتابة
Candlestick|شمعدان
Vase|مزهرية
Doormat|ممسحة أرجل
Hammock|أرجوحة شبكية
Mousetrap|مصيدة فئران
Megaphone|مكبر صوت
`],

places: [`
School|مدرسة
Park|حديقة
Beach|شاطئ
Zoo|حديقة حيوانات
Hospital|مستشفى
Farm|مزرعة
Mountain|جبل
Desert|صحراء
Forest|غابة
Sea|بحر
River|نهر
Island|جزيرة
Playground|ملعب أطفال
Supermarket|سوبرماركت
Mosque|مسجد
Castle|قلعة
Swimming pool|مسبح
Airport|مطار
Library|مكتبة
Restaurant|مطعم
Kitchen|مطبخ
Bathroom|حمام
Bedroom|غرفة نوم
Garden|حديقة منزل
Cave|كهف
Volcano|بركان
Bridge|جسر
Street|شارع
City|مدينة
Village|قرية
Toy store|محل ألعاب
Bakery|مخبز
Classroom|فصل دراسي
Outer space|الفضاء
Circus|سيرك
Aquarium|حوض أسماك
Lake|بحيرة
Waterfall|شلال
Igloo|كوخ ثلجي
Pyramid|هرم
Lighthouse|منارة
Train station|محطة قطار
Gas station|محطة بنزين
Cinema|سينما
Stadium|ملعب
Shopping mall|مول
`,`
Museum|متحف
Bank|بنك
Post office|مكتب بريد
Police station|مركز شرطة
Fire station|مركز إطفاء
Pharmacy|صيدلية
Hotel|فندق
Office|مكتب
Factory|مصنع
Prison|سجن
Palace|قصر
Church|كنيسة
University|جامعة
Kindergarten|روضة
Gym|نادي رياضي
Barber shop|محل حلاقة
Market|سوق
Old souq|سوق شعبي
Harbor|ميناء
Marina|مرسى
Parking lot|موقف سيارات
Highway|طريق سريع
Roundabout|دوار
Tunnel|نفق
Skyscraper|ناطحة سحاب
Tower|برج
Amusement park|مدينة ملاهي
Water park|ملاهي مائية
Theater|مسرح
Cafe|مقهى
Diwaniya|ديوانية
Chalet|شاليه
Camp|مخيم
Oasis|واحة
Valley|وادي
Canyon|أخدود
Glacier|نهر جليدي
Jungle|أدغال
Swamp|مستنقع
Coral reef|شعاب مرجانية
Iceberg|جبل جليدي
North Pole|القطب الشمالي
Space station|محطة فضائية
Laboratory|مختبر
Attic|علية
Basement|قبو
Garage|كراج
Balcony|شرفة
Rooftop|سطح
Bus stop|موقف حافلات
Clinic|عيادة
Dental clinic|عيادة أسنان
Bowling alley|صالة بولينج
Ice rink|حلبة تزلج
Golf course|ملعب جولف
Racetrack|حلبة سباق
Barn|حظيرة
Stable|إسطبل
Pier|رصيف بحري
Car wash|مغسلة سيارات
Laundry|مغسلة ملابس
Bookstore|مكتبة لبيع الكتب
Flower shop|محل زهور
Pet shop|محل حيوانات أليفة
Butcher shop|ملحمة
Fish market|سوق السمك
Treehouse|بيت الشجرة
Haunted house|بيت مسكون
Maze|متاهة
Beach hut|كوخ شاطئ
Hair salon|صالون تجميل
Electronics store|محل إلكترونيات
Music shop|محل آلات موسيقية
Food court|ساحة المطاعم
Wedding hall|قاعة أفراح
Graduation hall|قاعة تخرج
Waiting room|غرفة انتظار
Football pitch|ملعب كرة قدم
Basketball court|ملعب كرة سلة
Shooting range|ميدان رماية
Car showroom|معرض سيارات
Bus station|محطة حافلات
Gift shop|محل هدايا
Ice cream shop|محل آيس كريم
`,`
Embassy|سفارة
Parliament|برلمان
Courthouse|محكمة
Observatory|مرصد
Planetarium|قبة فلكية
Ruins|آثار
Colosseum|الكولوسيوم
Eiffel Tower|برج إيفل
Big Ben|ساعة بيغ بن
Statue of Liberty|تمثال الحرية
Great Wall of China|سور الصين العظيم
Taj Mahal|تاج محل
Burj Khalifa|برج خليفة
Kuwait Towers|أبراج الكويت
Pyramids of Giza|أهرامات الجيزة
Petra|البتراء
Leaning Tower of Pisa|برج بيزا المائل
Stonehenge|ستونهنج
Mount Everest|جبل إيفرست
Niagara Falls|شلالات نياغارا
Sahara Desert|الصحراء الكبرى
Amazon rainforest|غابات الأمازون
Grand Canyon|الأخدود العظيم
Golden Gate Bridge|جسر البوابة الذهبية
Sydney Opera House|دار أوبرا سيدني
Machu Picchu|ماتشو بيتشو
Mount Fuji|جبل فوجي
Times Square|تايمز سكوير
Hollywood sign|لافتة هوليوود
Disneyland|ديزني لاند
Venice|البندقية
Dead Sea|البحر الميت
Nile River|نهر النيل
Failaka Island|جزيرة فيلكا
Souq Al-Mubarakiya|سوق المباركية
Liberation Tower|برج التحرير
Tundra|تندرا
Savanna|سافانا
Archipelago|أرخبيل
Peninsula|شبه جزيرة
Plateau|هضبة
Delta|دلتا
Lagoon|بحيرة شاطئية
Quarry|محجر
Mine|منجم
Oil rig|منصة نفط
Oil refinery|مصفاة نفط
Dam|سد
Power plant|محطة كهرباء
Greenhouse|بيت زراعي
Orchard|بستان
Rainforest|غابة مطيرة
Sand dunes|كثبان رملية
Bazaar|بازار
Dock|حوض سفن
Control tower|برج المراقبة
Wind farm|مزرعة رياح
Hot spring|نبع حار
Cliff|جرف
Hill|تل
Meadow|مرج
Pond|بركة
Bay|خليج
Strait|مضيق
Crater|فوهة بركان
Geyser|ينبوع حار متفجر
Ski resort|منتجع تزلج
Theme park|مدينة ترفيهية
Train tunnel|نفق قطار
Port|ميناء تجاري
`],

countries: [`
Kuwait|الكويت
Saudi Arabia|السعودية
Egypt|مصر
UAE|الإمارات
Qatar|قطر
Bahrain|البحرين
Oman|عُمان
USA|أمريكا
Britain|بريطانيا
France|فرنسا
Italy|إيطاليا
Spain|إسبانيا
Japan|اليابان
China|الصين
India|الهند
Brazil|البرازيل
Canada|كندا
Australia|أستراليا
Germany|ألمانيا
Russia|روسيا
Turkey|تركيا
Mexico|المكسيك
Morocco|المغرب
Jordan|الأردن
Lebanon|لبنان
Iraq|العراق
Argentina|الأرجنتين
Portugal|البرتغال
Greece|اليونان
South Korea|كوريا الجنوبية
`,`
Syria|سوريا
Palestine|فلسطين
Yemen|اليمن
Tunisia|تونس
Algeria|الجزائر
Libya|ليبيا
Sudan|السودان
Iran|إيران
Pakistan|باكستان
Afghanistan|أفغانستان
Indonesia|إندونيسيا
Malaysia|ماليزيا
Thailand|تايلاند
Philippines|الفلبين
Vietnam|فيتنام
Singapore|سنغافورة
Sri Lanka|سريلانكا
Bangladesh|بنغلاديش
Nepal|نيبال
Netherlands|هولندا
Belgium|بلجيكا
Switzerland|سويسرا
Sweden|السويد
Norway|النرويج
Denmark|الدنمارك
Finland|فنلندا
Ireland|أيرلندا
Poland|بولندا
Austria|النمسا
Ukraine|أوكرانيا
Croatia|كرواتيا
Colombia|كولومبيا
Chile|تشيلي
Peru|بيرو
Cuba|كوبا
Jamaica|جامايكا
Nigeria|نيجيريا
Kenya|كينيا
South Africa|جنوب أفريقيا
Ethiopia|إثيوبيا
Senegal|السنغال
Ghana|غانا
Cameroon|الكاميرون
New Zealand|نيوزيلندا
Iceland|آيسلندا
Maldives|جزر المالديف
North Korea|كوريا الشمالية
Mauritania|موريتانيا
Somalia|الصومال
`,`
Djibouti|جيبوتي
Comoros|جزر القمر
Azerbaijan|أذربيجان
Georgia|جورجيا
Armenia|أرمينيا
Kazakhstan|كازاخستان
Uzbekistan|أوزبكستان
Kyrgyzstan|قيرغيزستان
Tajikistan|طاجيكستان
Turkmenistan|تركمانستان
Mongolia|منغوليا
Myanmar|ميانمار
Cambodia|كمبوديا
Laos|لاوس
Bhutan|بوتان
Brunei|بروناي
Hungary|المجر
Czech Republic|التشيك
Slovakia|سلوفاكيا
Romania|رومانيا
Bulgaria|بلغاريا
Serbia|صربيا
Bosnia|البوسنة
Albania|ألبانيا
Montenegro|الجبل الأسود
North Macedonia|مقدونيا الشمالية
Slovenia|سلوفينيا
Estonia|إستونيا
Latvia|لاتفيا
Lithuania|ليتوانيا
Belarus|بيلاروسيا
Moldova|مولدوفا
Luxembourg|لوكسمبورغ
Monaco|موناكو
Malta|مالطا
Cyprus|قبرص
Vatican|الفاتيكان
Venezuela|فنزويلا
Ecuador|الإكوادور
Bolivia|بوليفيا
Paraguay|باراغواي
Uruguay|الأوروغواي
Panama|بنما
Costa Rica|كوستاريكا
Honduras|هندوراس
Guatemala|غواتيمالا
Haiti|هايتي
Bahamas|جزر البهاما
Tanzania|تنزانيا
Uganda|أوغندا
Rwanda|رواندا
Madagascar|مدغشقر
Mali|مالي
Niger|النيجر
Chad|تشاد
Ivory Coast|ساحل العاج
Congo|الكونغو
Angola|أنغولا
Zambia|زامبيا
Zimbabwe|زيمبابوي
Mozambique|موزمبيق
Namibia|ناميبيا
Botswana|بوتسوانا
Eritrea|إريتريا
Fiji|فيجي
Papua New Guinea|بابوا غينيا الجديدة
`],

movies: [`
Superhero|بطل خارق
Robot|روبوت
Pirate|قرصان
Dinosaur|ديناصور
Wizard|ساحر
Princess|أميرة
Prince|أمير
King|ملك
Queen|ملكة
Knight|فارس
Dragon|تنين
Ghost|شبح
Monster|وحش
Alien|كائن فضائي
Mermaid|حورية البحر
Fairy|جنية
Unicorn|يونيكورن
Witch|ساحرة
Clown|مهرج
Spaceship|سفينة فضاء
Treasure|كنز
Magic wand|عصا سحرية
Cowboy|راعي بقر
Ninja|نينجا
Astronaut|رائد فضاء
Zombie|زومبي
Vampire|مصاص دماء
Giant|عملاق
Elf|قزم
Cape|عباءة
Mask|قناع
Magic carpet|بساط سحري
Genie|مارد
Magic lamp|المصباح السحري
Snow White|بياض الثلج
Cinderella|سندريلا
Mickey Mouse|ميكي ماوس
SpongeBob|سبونج بوب
Tom and Jerry|توم وجيري
Batman|باتمان
Spider-Man|سبايدر مان
Superman|سوبرمان
Pikachu|بيكاتشو
Frozen|فروزن
Shrek|شريك
Toy Story|حكاية لعبة
The Lion King|الأسد الملك
Minions|المينيونز
Mario|ماريو
Sonic|سونيك
Pinocchio|بينوكيو
Aladdin|علاء الدين
Peter Pan|بيتر بان
`,`
Harry Potter|هاري بوتر
Star Wars|حرب النجوم
Titanic|تايتانيك
Avengers|المنتقمون
Iron Man|الرجل الحديدي
Hulk|هالك
Captain America|كابتن أمريكا
Thor|ثور
Black Panther|النمر الأسود
Wonder Woman|المرأة الخارقة
Joker|الجوكر
Darth Vader|دارث فيدر
Yoda|يودا
Lightsaber|سيف ضوئي
Jurassic Park|الحديقة الجوراسية
King Kong|كينغ كونغ
Godzilla|غودزيلا
Transformers|المتحولون
Pirates of the Caribbean|قراصنة الكاريبي
Finding Nemo|البحث عن نيمو
Cars|سيارات
Up|فوق
Coco|كوكو
Moana|موانا
Inside Out|قلباً وقالباً
Ratatouille|الفأر الطباخ
Kung Fu Panda|كونغ فو باندا
Ice Age|العصر الجليدي
Despicable Me|أنا الحقير
Zootopia|زوتوبيا
Beauty and the Beast|الجميلة والوحش
The Little Mermaid|حورية البحر الصغيرة
The Jungle Book|كتاب الأدغال
Tarzan|طرزان
Dumbo|دامبو
Bambi|بامبي
Winnie the Pooh|ويني الدبدوب
Scooby-Doo|سكوبي دو
The Simpsons|عائلة سمبسون
Garfield|غارفيلد
The Smurfs|السنافر
Popeye|باباي
Pink Panther|النمر الوردي
Captain Majid|كابتن ماجد
Grendizer|جريندايزر
Detective Conan|المحقق كونان
Pokémon|بوكيمون
Naruto|ناروتو
One Piece|ون بيس
Dragon Ball|دراغون بول
Hello Kitty|هيلو كيتي
Barbie|باربي
Zorro|زورو
Sherlock Holmes|شيرلوك هولمز
James Bond|جيمس بوند
Mr. Bean|مستر بين
Squid Game|لعبة الحبار
Oscar award|جائزة الأوسكار
Red carpet|السجادة الحمراء
Film director|مخرج
Clapperboard|لوح التصوير
3D glasses|نظارة ثلاثية الأبعاد
Movie ticket|تذكرة سينما
Werewolf|مستذئب
Mummy|مومياء
Frankenstein|فرانكنشتاين
Dracula|دراكولا
Time machine|آلة الزمن
Invisible man|الرجل الخفي
Robin Hood|روبن هود
Sinbad|السندباد
Ali Baba|علي بابا
Shahrazad|شهرزاد
`,`
The Matrix|ماتريكس
Inception|إنسبشن
Avatar|أفاتار
Interstellar|بين النجوم
The Godfather|العراب
Jaws|الفك المفترس
E.T.|إي تي
Back to the Future|العودة إلى المستقبل
Home Alone|وحيداً في المنزل
Ghostbusters|صائدو الأشباح
The Lord of the Rings|سيد الخواتم
The Hobbit|الهوبيت
Gandalf|غاندالف
Gollum|غولوم
The Hunger Games|ألعاب الجوع
Mission Impossible|المهمة المستحيلة
Fast and Furious|السريع والغاضب
Rocky|روكي
Terminator|المبيد
Gladiator|المصارع
Forrest Gump|فورست غامب
Spirited Away|المخطوفة
Totoro|توتورو
Attack on Titan|هجوم العمالقة
Game of Thrones|صراع العروش
Friends|فريندز
Money Heist|لا كاسا دي بابيل
Wednesday|وينزداي
Deadpool|ديدبول
Wolverine|ولفرين
Doctor Strange|دكتور سترينج
Ant-Man|الرجل النملة
Groot|غروت
Thanos|ثانوس
Venom|فينوم
Aquaman|أكوامان
The Flash|فلاش
Catwoman|المرأة القطة
Bumblebee|بامبلبي
Optimus Prime|أوبتيموس برايم
WALL-E|وول-إي
Buzz Lightyear|باز يطير
Woody|وودي
Elsa|إلسا
Olaf|أولاف
Stitch|ستيتش
Simba|سيمبا
Dory|دوري
Lightning McQueen|ماكوين
Puss in Boots|القط ذو الحذاء
Jack Sparrow|جاك سبارو
Indiana Jones|إنديانا جونز
Hogwarts|هوغوورتس
The Grinch|غرينش
Adnan and Lina|عدنان ولينا
Sally|سالي
Bakkar|بكار
Freej|فريج
Tash Ma Tash|طاش ما طاش
Captain Hook|كابتن هوك
Rapunzel|رابونزل
Mulan|مولان
Hercules|هرقل
Tinker Bell|تنكر بيل
Maleficent|ماليفيسنت
Shazam|شازام
Spider-Verse|عالم العنكبوت
Master Shifu|المعلم شيفو
Po the panda|الباندا بو
Princess Fiona|الأميرة فيونا
Donkey (Shrek)|حمار شريك
Pumbaa|بومبا
Timon|تيمون
Nala|نالا
Scar|سكار
Ursula|أورسولا
`],

sports: [`
Football|كرة القدم
Basketball|كرة السلة
Tennis|تنس
Swimming|سباحة
Running|جري
Cycling|ركوب الدراجات
Boxing|ملاكمة
Golf|جولف
Volleyball|كرة الطائرة
Skiing|تزلج على الثلج
Ice skating|تزلج على الجليد
Karate|كاراتيه
Fishing|صيد السمك
Horse riding|ركوب الخيل
Goal|هدف
Trophy|كأس
Medal|ميدالية
Whistle|صافرة
Referee|حكم
Jump rope|نط الحبل
Hula hoop|هولا هوب
Bowling|بولينج
Ping pong|تنس الطاولة
Baseball|بيسبول
Surfing|ركوب الأمواج
Diving|غوص
Tug of war|شد الحبل
Race|سباق
Finish line|خط النهاية
Gold medal|ميدالية ذهبية
Helmet|خوذة
Sneakers|حذاء رياضي
Stopwatch|ساعة إيقاف
Yoga|يوغا
Dancing|رقص
Climbing|تسلق
Hiking|المشي في الجبال
Basketball hoop|سلة كرة السلة
Goalkeeper|حارس مرمى
Penalty kick|ضربة جزاء
`,`
Badminton|ريشة طائرة
Handball|كرة اليد
Hockey|هوكي
Ice hockey|هوكي الجليد
Rugby|رجبي
American football|كرة القدم الأمريكية
Cricket|كريكيت
Snooker|سنوكر
Billiards|بلياردو
Darts|رمي السهام
Archery|رماية بالقوس
Shooting|رماية
Fencing|مبارزة
Wrestling|مصارعة
Judo|جودو
Taekwondo|تايكوندو
Kung fu|كونغ فو
Weightlifting|رفع أثقال
Gymnastics|جمباز
Marathon|ماراثون
Triathlon|ترايثلون
High jump|القفز العالي
Long jump|الوثب الطويل
Pole vault|القفز بالزانة
Javelin|رمي الرمح
Shot put|رمي الجلة
Discus|رمي القرص
Hurdles|سباق الحواجز
Relay race|سباق التتابع
Sprint|عدو سريع
Rowing|تجديف
Kayaking|كاياك
Sailing|إبحار
Water polo|كرة الماء
Water skiing|تزلج على الماء
Jet ski|جت سكي
Snowboarding|تزلج على اللوح
Skateboarding|التزلج على اللوح
Rollerblading|تزلج بالعجلات
Motocross|موتوكروس
Formula 1|فورمولا 1
Car racing|سباق سيارات
Drifting|تفحيط
Camel racing|سباق الهجن
Falconry|الصيد بالصقور
Horse racing|سباق الخيل
Polo|بولو
Padel|بادل
Squash|إسكواش
Foosball|بيبي فوت
Chess|شطرنج
Esports|رياضات إلكترونية
Parkour|باركور
Bungee jumping|القفز بالحبال
Skydiving|القفز المظلي
Paragliding|طيران شراعي
Scuba diving|غوص بالأكسجين
Rock climbing|تسلق الصخور
Treadmill|جهاز مشي
Dumbbell|دمبل
Push-ups|تمرين الضغط
Sit-ups|تمرين البطن
Team captain|كابتن الفريق
Coach|مدرب
Fans|جماهير
Scoreboard|لوحة النتائج
Red card|بطاقة حمراء
Yellow card|بطاقة صفراء
Offside|تسلل
Corner kick|ركلة ركنية
Free kick|ركلة حرة
Header|ضربة رأس
Slam dunk|تغميسة
Knockout|ضربة قاضية
Boxing gloves|قفازات ملاكمة
Racket|مضرب
Shuttlecock|ريشة
Net|شبكة
Hat trick|هاتريك
Olympics|الأولمبياد
World Cup|كأس العالم
Champions League|دوري الأبطال
Podium|منصة التتويج
Mascot|تميمة
Messi|ميسي
Ronaldo|رونالدو
`,`
Curling|كيرلنغ
Bobsleigh|الزلاجة الجماعية
Biathlon|بياثلون
Decathlon|العشاري
Modern pentathlon|الخماسي الحديث
Artistic swimming|السباحة الإيقاعية
Diving board|منصة القفز
Trampoline|ترامبولين
Sumo|سومو
Kickboxing|كيك بوكسينغ
MMA|فنون قتالية مختلطة
Capoeira|كابويرا
Lacrosse|لاكروس
Softball|سوفتبول
Canoeing|التجديف بالكانو
Windsurfing|ركوب الأمواج الشراعي
Kitesurfing|التزلج الشراعي
Sandboarding|التزلج على الرمال
Dune bashing|التطعيس
Figure skating|التزلج الفني
Speed skating|التزلج السريع
Race walking|المشي السريع
Hammer throw|رمي المطرقة
Balance beam|عارضة التوازن
Gymnastic rings|الحلق
Pommel horse|حصان المقابض
Parallel bars|المتوازي
Bench press|ضغط البنش
Deadlift|الرفعة الميتة
Squat|القرفصاء
Pilates|بيلاتس
Aerobics|أيروبكس
Zumba|زومبا
Bicycle kick|ركلة مقصية
Own goal|هدف عكسي
Penalty shootout|ركلات الترجيح
Extra time|وقت إضافي
Half time|استراحة الشوطين
VAR|تقنية الفيديو
Linesman|حكم الراية
Goal post|القائم
Crossbar|العارضة
Pit stop|التوقف في الحفرة
Checkered flag|العلم المربع
Grand slam|غراند سلام
Ace serve|إرسال ساحق
Hole in one|ضربة واحدة
Golf caddie|حامل المضارب
Bullseye|منتصف الهدف
Mohamed Salah|محمد صلاح
Michael Jordan|مايكل جوردن
Usain Bolt|يوسين بولت
Muhammad Ali|محمد علي كلاي
Neymar|نيمار
Mbappé|مبابي
LeBron James|ليبرون جيمس
Serena Williams|سيرينا ويليامز
Roger Federer|روجر فيدرر
Tiger Woods|تايغر وودز
Lewis Hamilton|لويس هاميلتون
Spinning class|دراجة ثابتة
Boxing ring|حلبة ملاكمة
Climbing wall|جدار التسلق
Water bottle|قارورة ماء
Jersey|قميص الفريق
Shin guards|واقي الساق
Kickoff|ضربة البداية
Substitute|لاعب بديل
Swimming cap|قبعة سباحة
Goggles|نظارة سباحة
Starting block|مكعب الانطلاق
Tennis court|ملعب تنس
Ski lift|مصعد التزلج
Surfboard|لوح ركوب الأمواج
Cheering crowd|جمهور يشجع
`],

actors_w: [`
Tom Cruise|توم كروز
Will Smith|ويل سميث
Leonardo DiCaprio|ليوناردو دي كابريو
Johnny Depp|جوني ديب
Brad Pitt|براد بيت
Angelina Jolie|أنجلينا جولي
The Rock|ذا روك
Jackie Chan|جاكي شان
Jim Carrey|جيم كاري
Keanu Reeves|كيانو ريفز
Tom Hanks|توم هانكس
Arnold Schwarzenegger|أرنولد شوارزنيجر
Sylvester Stallone|سيلفستر ستالون
Vin Diesel|فين ديزل
Morgan Freeman|مورغان فريمان
Robert Downey Jr.|روبرت داوني جونيور
Chris Hemsworth|كريس هيمسورث
Scarlett Johansson|سكارليت جوهانسون
Rowan Atkinson|روان أتكينسون
Charlie Chaplin|شارلي شابلن
Jason Statham|جيسون ستاثام
Denzel Washington|دينزل واشنطن
Zendaya|زندايا
Tom Holland|توم هولاند
`,`
Al Pacino|آل باتشينو
Robert De Niro|روبرت دي نيرو
Nicolas Cage|نيكولاس كيج
Matt Damon|مات ديمون
Ben Affleck|بن أفليك
George Clooney|جورج كلوني
Christian Bale|كريستيان بيل
Hugh Jackman|هيو جاكمان
Ryan Reynolds|ريان رينولدز
Ryan Gosling|رايان غوسلينغ
Chris Evans|كريس إيفانز
Chris Pratt|كريس برات
Mark Ruffalo|مارك رافالو
Samuel L. Jackson|صامويل جاكسون
Harrison Ford|هاريسون فورد
Daniel Radcliffe|دانيال رادكليف
Emma Watson|إيما واتسون
Margot Robbie|مارغو روبي
Jennifer Aniston|جينيفر أنيستون
Julia Roberts|جوليا روبرتس
Meryl Streep|ميريل ستريب
Nicole Kidman|نيكول كيدمان
Anne Hathaway|آن هاثاواي
Sandra Bullock|ساندرا بولوك
Cameron Diaz|كاميرون دياز
Kevin Hart|كيفن هارت
Eddie Murphy|إيدي ميرفي
Adam Sandler|آدم ساندلر
Ben Stiller|بن ستيلر
Jack Black|جاك بلاك
Owen Wilson|أوين ويلسون
Bruce Willis|بروس ويليس
Liam Neeson|ليام نيسون
Anthony Hopkins|أنتوني هوبكنز
Benedict Cumberbatch|بنديكت كامبرباتش
Tom Hardy|توم هاردي
Cillian Murphy|كيليان مورفي
Timothée Chalamet|تيموثي شالاميه
Henry Cavill|هنري كافيل
Jason Momoa|جيسون موموا
Idris Elba|إدريس ألبا
Rami Malek|رامي مالك
Jake Gyllenhaal|جيك جيلنهال
Emma Stone|إيما ستون
Jennifer Lawrence|جينيفر لورانس
Halle Berry|هالي بيري
Salma Hayek|سلمى حايك
Keira Knightley|كيرا نايتلي
Orlando Bloom|أورلاندو بلوم
Paul Walker|بول ووكر
Steve Carell|ستيف كاريل
Jennifer Lopez|جينيفر لوبيز
`,`
Joaquin Phoenix|خواكين فينيكس
Heath Ledger|هيث ليدجر
Jared Leto|جاريد ليتو
Matthew McConaughey|ماثيو ماكونهي
Russell Crowe|راسل كرو
Kevin Costner|كيفن كوستنر
Clint Eastwood|كلينت إيستوود
Jack Nicholson|جاك نيكلسون
Marlon Brando|مارلون براندو
Audrey Hepburn|أودري هيبورن
Marilyn Monroe|مارلين مونرو
Bruce Lee|بروس لي
Jet Li|جيت لي
Pedro Pascal|بيدرو باسكال
Oscar Isaac|أوسكار إيساك
Florence Pugh|فلورنس بيو
Anya Taylor-Joy|أنيا تايلور جوي
Jenna Ortega|جينا أورتيغا
Millie Bobby Brown|ميلي بوبي براون
Austin Butler|أوستن بتلر
Adam Driver|آدم درايفر
Mahershala Ali|ماهرشالا علي
Viola Davis|فيولا ديفيس
Jamie Foxx|جيمي فوكس
Chadwick Boseman|تشادويك بوسمان
Michael B. Jordan|مايكل بي جوردان
Helena Bonham Carter|هيلينا بونهام كارتر
Gary Oldman|غاري أولدمان
Ralph Fiennes|رالف فاينز
Daniel Craig|دانيال كريغ
Sean Connery|شون كونري
Pierce Brosnan|بيرس بروسنان
Mark Wahlberg|مارك والبرغ
Sofia Vergara|صوفيا فيرغارا
`],

actors_a: [`
Adel Emam|عادل إمام
Abdulhussain Abdulredha|عبدالحسين عبدالرضا
Saad Al-Faraj|سعد الفرج
Hayat Al-Fahad|حياة الفهد
Souad Abdullah|سعاد عبدالله
Mohamed Henedy|محمد هنيدي
Ahmed Helmy|أحمد حلمي
Mohamed Ramadan|محمد رمضان
Nasser Al-Qasabi|ناصر القصبي
Ahmed Ezz|أحمد عز
Karim Abdel Aziz|كريم عبدالعزيز
Yousra|يسرا
Omar Sharif|عمر الشريف
Duraid Lahham|دريد لحام
Tareq Al-Ali|طارق العلي
Dawood Hussain|داود حسين
Ahmed El-Sakka|أحمد السقا
Mona Zaki|منى زكي
Yasmine Abdel Aziz|ياسمين عبدالعزيز
Ghanim Al-Saleh|غانم الصالح
Ramez Galal|رامز جلال
`,`
Mahmoud Abdel Aziz|محمود عبدالعزيز
Ahmed Zaki|أحمد زكي
Faten Hamama|فاتن حمامة
Soad Hosny|سعاد حسني
Ismail Yassin|إسماعيل ياسين
Fouad El-Mohandes|فؤاد المهندس
Samir Ghanem|سمير غانم
Nour El-Sherif|نور الشريف
Yehia El-Fakharany|يحيى الفخراني
Hend Sabry|هند صبري
Nelly Karim|نيللي كريم
Mohamed Saad|محمد سعد
Ahmed Mekky|أحمد مكي
Asser Yassin|آسر ياسين
Amir Karara|أمير كرارة
Ahmed Fahmy|أحمد فهمي
Ghada Abdel Razek|غادة عبدالرازق
Elham Shahin|إلهام شاهين
Laila Elwi|ليلى علوي
Sherihan|شريهان
Abdullah Al-Sadhan|عبدالله السدحان
Fayez Al-Malki|فايز المالكي
Mohammed Al-Mansour|محمد المنصور
Abdulrahman Al-Aqel|عبدالرحمن العقل
Huda Hussein|هدى حسين
Ilham Al-Fadala|إلهام الفضالة
Shojoon Al-Hajri|شجون الهاجري
Abdulmohsen Al-Nimr|عبدالمحسن النمر
Bashar Al-Shatti|بشار الشطي
Haya Abdulsalam|هيا عبدالسلام
Mona Shaddad|منى شداد
Jamal Al-Radhan|جمال الردهان
Bassam Kousa|بسام كوسا
Abbas Al-Nouri|عباس النوري
Ayman Zeidan|أيمن زيدان
Taim Hassan|تيم حسن
Qusai Khouli|قصي خولي
Bassel Khayyat|باسل خياط
Sulafa Memar|سلاف معمار
Kinda Alloush|كندة علوش
Nadine Nassib Njeim|نادين نسيب نجيم
Ibrahim Al-Harbi|إبراهيم الحربي
Hassan Hosny|حسن حسني
Khaled Saleh|خالد صالح
`,`
Rushdy Abaza|رشدي أباظة
Naguib El-Rihani|نجيب الريحاني
Adel Adham|عادل أدهم
Mahmoud El-Meliguy|محمود المليجي
Hind Rostom|هند رستم
Shadia|شادية
Salah Zulfikar|صلاح ذو الفقار
Khaled El-Nabawy|خالد النبوي
Hany Salama|هاني سلامة
Mahmoud Hemida|محمود حميدة
Sherif Mounir|شريف منير
Ezzat Abou Aouf|عزت أبو عوف
Khalid Al-Nafisi|خالد النفيسي
Ali Al-Mufidi|علي المفيدي
Mariam Al-Saleh|مريم الصالح
Mariam Al-Ghadban|مريم الغضبان
Jassim Al-Nabhan|جاسم النبهان
Mohammed Jaber|محمد جابر
Intisar Al-Sharrah|انتصار الشراح
Zahra Al-Kharji|زهرة الخرجي
Asaad Fedda|أسعد فضة
Rashid Assaf|رشيد عساف
Jamal Suleiman|جمال سليمان
Mona Wassef|منى واصف
Yasser Al-Azma|ياسر العظمة
Abed Fahd|عابد فهد
`],

singers_w: [`
Michael Jackson|مايكل جاكسون
Taylor Swift|تايلور سويفت
Justin Bieber|جاستن بيبر
Ed Sheeran|إد شيران
Shakira|شاكيرا
Beyoncé|بيونسيه
Rihanna|ريانا
Adele|أديل
Eminem|إمينيم
Bruno Mars|برونو مارس
Lady Gaga|ليدي غاغا
Selena Gomez|سيلينا غوميز
Ariana Grande|أريانا غراندي
The Weeknd|ذا ويكند
Elvis Presley|إلفيس بريسلي
Drake|دريك
Billie Eilish|بيلي آيليش
Katy Perry|كاتي بيري
Celine Dion|سيلين ديون
Snoop Dogg|سنوب دوغ
Dua Lipa|دوا ليبا
Madonna|مادونا
BTS|بي تي إس
Coldplay|كولدبلاي
`,`
Whitney Houston|ويتني هيوستن
Mariah Carey|ماريا كاري
Britney Spears|بريتني سبيرز
Christina Aguilera|كريستينا أغيليرا
Pitbull|بيتبول
Enrique Iglesias|إنريكي إغليسياس
Ricky Martin|ريكي مارتن
Shawn Mendes|شون منديز
Harry Styles|هاري ستايلز
One Direction|ون دايركشن
Backstreet Boys|باكستريت بويز
The Beatles|البيتلز
Queen|فرقة كوين
Freddie Mercury|فريدي ميركوري
Bob Marley|بوب مارلي
Frank Sinatra|فرانك سيناترا
Stevie Wonder|ستيفي وندر
Elton John|إلتون جون
Sia|سيا
Charlie Puth|تشارلي بوث
Post Malone|بوست مالون
Doja Cat|دوجا كات
Nicki Minaj|نيكي ميناج
Cardi B|كاردي بي
Kanye West|كانييه ويست
Jay-Z|جاي زي
50 Cent|فيفتي سنت
Akon|إيكون
Usher|أشر
Chris Brown|كريس براون
Alicia Keys|أليشيا كيز
Pharrell Williams|فاريل ويليامز
Imagine Dragons|إيماجن دراغونز
Maroon 5|مارون 5
Linkin Park|لينكن بارك
Daft Punk|دافت بانك
ABBA|أبا
Olivia Rodrigo|أوليفيا رودريغو
Miley Cyrus|مايلي سايرس
Sabrina Carpenter|سابرينا كاربنتر
Bad Bunny|باد باني
BLACKPINK|بلاك بينك
PSY|ساي
Avicii|أفيتشي
Calvin Harris|كالفن هاريس
Marshmello|مارشميلو
Alan Walker|آلان ووكر
David Guetta|ديفيد غيتا
Lionel Richie|ليونيل ريتشي
`,`
Prince|برنس
David Bowie|ديفيد بوي
Tina Turner|تينا تيرنر
Bon Jovi|بون جوفي
Metallica|ميتاليكا
AC/DC|إيه سي دي سي
Nirvana|نيرفانا
Guns N' Roses|غنز آند روزز
The Rolling Stones|رولينغ ستونز
Pink Floyd|بينك فلويد
Bee Gees|بي جيز
Louis Armstrong|لويس أرمسترونغ
Ray Charles|راي تشارلز
Aretha Franklin|أريثا فرانكلين
Amy Winehouse|إيمي واينهاوس
Lana Del Rey|لانا ديل ري
Sam Smith|سام سميث
Lewis Capaldi|لويس كابالدي
Hozier|هوزير
Kendrick Lamar|كندريك لامار
Travis Scott|ترافيس سكوت
Halsey|هالزي
Camila Cabello|كاميلا كابيو
Bebe Rexha|بيبي ريكسا
Jason Derulo|جيسون ديرولو
Ne-Yo|نيو
Sean Paul|شون بول
Luis Fonsi|لويس فونسي
J Balvin|جي بالفين
Rosalía|روساليا
Andrea Bocelli|أندريا بوتشيلي
Luciano Pavarotti|لوتشيانو بافاروتي
Tupac|توباك
Jungkook|جونغكوك
`],

singers_a: [`
Umm Kulthum|أم كلثوم
Fairuz|فيروز
Amr Diab|عمرو دياب
Mohammed Abdu|محمد عبده
Abdel Halim Hafez|عبدالحليم حافظ
Nancy Ajram|نانسي عجرم
Haifa Wehbe|هيفاء وهبي
Elissa|إليسا
Kadim Al Sahir|كاظم الساهر
Tamer Hosny|تامر حسني
Hussain Al Jassmi|حسين الجسمي
Rashed Al Majed|راشد الماجد
Abdullah Al Ruwaished|عبدالله الرويشد
Nabeel Shuail|نبيل شعيل
Majid Al Mohandis|ماجد المهندس
Assala|أصالة
Sherine|شيرين
Wael Kfoury|وائل كفوري
Ragheb Alama|راغب علامة
Mohamed Hamaki|محمد حماقي
Balqees|بلقيس
Ahlam|أحلام
Nawal Al Kuwaitia|نوال الكويتية
Mohammed Assaf|محمد عساف
Saad Lamjarred|سعد لمجرد
Maher Zain|ماهر زين
`,`
Warda|وردة
Sabah|صباح
Wadih El Safi|وديع الصافي
Mohammed Abdel Wahab|محمد عبدالوهاب
Farid Al-Atrash|فريد الأطرش
Talal Maddah|طلال مداح
Abu Bakr Salem|أبو بكر سالم
Abdulkarim Abdulqader|عبدالكريم عبدالقادر
Shadi Al Khaleej|شادي الخليج
Abdulmajeed Abdullah|عبدالمجيد عبدالله
Rabeh Saqer|رابح صقر
Ayed|عايض
Dalia Mubarak|داليا مبارك
Waleed Al Shami|وليد الشامي
Fouad Abdulwahed|فؤاد عبدالواحد
Diana Haddad|ديانا حداد
Najwa Karam|نجوى كرم
Myriam Fares|ميريام فارس
Ruby|روبي
Angham|أنغام
Latifa|لطيفة
Mohamed Mounir|محمد منير
Hany Shaker|هاني شاكر
Hakim|حكيم
Ahmed Saad|أحمد سعد
Wegz|ويجز
Marwan Pablo|مروان بابلو
Nassif Zeytoun|ناصيف زيتون
Melhem Zein|ملحم زين
Ramy Sabry|رامي صبري
Saber Rebai|صابر الرباعي
Cheb Khaled|الشاب خالد
Hamza Namira|حمزة نمرة
Sami Yusuf|سامي يوسف
Humood AlKhudher|حمود الخضر
Mustafa Ahmed|مصطفى أحمد
`,`
Sayed Darwish|سيد درويش
Asmahan|أسمهان
Majida El Roumi|ماجدة الرومي
Marcel Khalife|مارسيل خليفة
Ziad Rahbani|زياد الرحباني
Sabah Fakhri|صباح فخري
Mayada El Hennawy|ميادة الحناوي
George Wassouf|جورج وسوف
Ehab Tawfik|إيهاب توفيق
Mohamed Fouad|محمد فؤاد
Hamid El Shaeri|حميد الشاعري
Ali El Haggar|علي الحجار
Medhat Saleh|مدحت صالح
Ghareed Al Shatie|غريد الشاطئ
Awad Doukhi|عوض دوخي
Aziza Jalal|عزيزة جلال
Etab|عتاب
Ibtisam Lutfi|ابتسام لطفي
Yara|يارا
Carole Samaha|كارول سماحة
Ilham Al Madfai|إلهام المدفعي
Saadoun Jaber|سعدون جابر
Hussein Al Deek|حسين الديك
Joseph Attieh|جوزيف عطية
Fares Karam|فارس كرم
Shamma Hamdan|شمة حمدان
`]
};
