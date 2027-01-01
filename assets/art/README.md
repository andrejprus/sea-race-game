# Гоночные кадры Sea Stack Sprint

Для [заставки и главного меню](../../README.md) подготовлены 220 снимков для 110 трасс. Пары 001–100 и 101–200 соответствуют трассам 01–100. Кадры 201–210 и 211–220 показывают десять городов Литвы в порядке этапов 101–110. Например, 062 и 162 показывают Барбадос. В каждом случае меняются направление движения, гидроцикл, детали тюнинга, экипировка и положение камеры. Цветная оптика поднята на шлем. В игре положение визора по-прежнему выбирает игрок.

## Как выбирается снимок

[Выбор кадра](../../src/ui/cover.js) хранит номера показанных снимков под ключом `sea-stack-sprint.covers.v1` отдельно от карьеры. За первые 110 показов каждая трасса встречается один раз. За следующие 110 выпадут другие кадры этих трасс. На границе серий и циклов одна и та же трасса не идёт дважды подряд. При недоступности хранилища или нехватке места список остаётся в памяти вкладки до перезагрузки. Ссылка с номером фотографии начинает собственную серию в этой вкладке. Выбранный кадр считается первым и не повторяется до конца серии. Порядок обычных запусков и литовской серии в хранилище сохраняется.

[Главное меню](../../src/ui/main-menu.js) открывает по одному изображению. В открытом меню снимки меняются через 12 секунд и при возвращении из других разделов. Заставка и первый кадр совпадают. Если первый снимок задерживается, кнопки становятся доступны, а снимок и подпись появляются после его загрузки. Для первого и последующих кадров отведено до 30 секунд на загрузку. Если сеть пропала или вкладка скрыта, меню ждёт возвращения. Если за это время прошли 12 секунд, игра продолжает с одного следующего кадра. Пропущенные интервалы не вызывают череду загрузок. Если фотография по прямой ссылке повреждена, после запасного кадра показ продолжается с другой трассы. Отсчёт до следующего кадра начинается после показа первого в меню. Во время игры и в скрытой вкладке таймер остановлен. При включённой экономии трафика остаётся один кадр. Режим «Меньше движения» отключает таймер и анимацию переходов. Прямой запуск с диска и Android работают без сети. Снимки в [covers](./covers) сохранены в AVIF размером 1672 × 941 пиксель. Если файл не открывается или браузер не поддерживает AVIF, игра пробует отдельный [кадр WebP](./rider.webp). Ошибка декодирования обоих файлов не мешает управлению.

В таблице `wake` для каждого фото заданы две точки брызг в процентах ширины и высоты, а также левая граница корпуса. Нулевая строка относится к запасному кадру. При замене изображения под тем же номером проверьте привязку пены, видимость лица, колена и опоры на подножке в обоих положениях телефона. [Водяной эффект](../../src/ui/loading-water.js) учитывает движение частиц и погоду. Настройка «Меньше движения» отключает анимацию.

## Как открыть литовские кадры

На первом старте после обновления игра выбирает один из 20 литовских кадров. [Литовская серия](https://searace.prus.dev/?photo=lt) перемешивается отдельно и хранит историю в `sea-stack-sprint.covers.lt.v1`. Ссылка с номером, например [Тракай](https://searace.prus.dev/?photo=216), сразу показывает нужный ракурс. Флаг и место берутся из атласа по номеру снимка, независимо от трассы последней гонки. Первые 50 трасс вымышлены, у них указаны название трассы и условная страна проведения.

## Откуда взялись изображения

В основе серии — взрослая гонщица с прежней обложки. Исходный портрет импортирован в OpenArt. Для каждого номера в самой игре собраны отдельные образцы корпуса, экипировки и шлема. По ним и общему портрету выполнена фотореалистичная генерация во встроенном image_gen. Мелкие детали рисунка и оборудования могут отличаться от трёхмерных моделей. На создание этой серии кредиты OpenArt не расходовались. Фотографии иллюстрируют места и технику игры. Гонка и гараж рисуются в реальном времени.

### Шрифты и материалы

Словесный знак [wordmark.svg](../wordmark.svg) состоит из кривых на основе [Racing Sans One](https://fontsource.org/fonts/racing-sans-one) и [Yellowtail](https://fontsource.org/fonts/yellowtail). Названия режимов в меню набраны Exo 2 SemiBold Italic с весом 600. Для него подключены локальные файлы [кириллицы](../fonts/exo-2-cyrillic-600-italic.woff2) и [латиницы](../fonts/exo-2-latin-600-italic.woff2). Подписи и пояснения используют Golos Text с весом 500–600. Для заголовков, номеров и сумм используется Russo One. Файлы шрифтов и лицензии хранятся в [fonts](../fonts/). Сеть при запуске не нужна.

Локальная текстура [rider-face.js](../materials/rider-face.js) проецируется на геометрию [головы](../../src/craft/portrait.js). Она подготовлена по портрету гонщицы с обложки. Положение век задаётся [отдельной сеткой](../../src/craft/eyelids.js). Пряди и фактуру кожи формирует [rider-material.js](../../src/render/rider-material.js). Движение косы рассчитывается в [braid.js](../../src/craft/braid.js).

### Ранние материалы OpenArt

По согласованию с пользователем в Personal Project сделаны четыре изображения GPT Image 2.5 Sunburst. Первая иллюстрация стоила 10 кредитов. Позже для моделирования головы подготовлены ещё три материала по 10 кредитов каждый. Всего израсходовано 40 из 46 кредитов. После последней генерации оставалось 6. Это стоимость конкретных заданий, она зависит от настроек.

Портрет, волосы и поверхность кожи использованы как ориентиры формы, оттенков и направления прядей. На результатах есть водяные знаки, на портрете знак проходит через глаза. Эти изображения не накладываются на персонажа. Публичные ссылки и данные аккаунта в игру не включены. Из проекта убраны галерея и её локальные иллюстрации. Серия для заставки не добавляет отдельного экрана просмотра.

### Этапы работы над исходной обложкой

<details><summary>Летний гоночный жилет без рукавов</summary>

The two attached images show the same adult professional racing athlete. Use image 1 as the final photograph, with one sports styling adjustment. Use the sleeveless cut and natural athletic arms from image 2 to replace the long black sleeves in image 1. Keep the fully opaque orange and black V-shaped life vest and harness of image 1 with all of its original shoulder padding, panels, neckline, coverage and strap details. Preserve everything outside the arms, including the face, racing goggles, helmet, braid, gloves, left background cliffs, buoy, jet ski, spray, and daylight. Professional sports magazine action shot. Original horizontal 16:9 edge-to-edge framing, identical scale, no text, brands or graphics.

Промежуточный референс для рук подготовлен в image_gen. В игру вошло одно итоговое изображение.

</details>

<details><summary>Вырез жилета</summary>

Edit the supplied wide 16:9 photorealistic sports cover photograph. Keep this exact fictional adult professional athlete, approximately age 30, and make ONE clear wardrobe change on the right. Tailor the neckline of her opaque black athletic zip top under the orange vest to have a noticeably wider and somewhat deeper plunging V. Move the two black edges farther outward, rounding the V slightly at the sides, and lower the small functional silver zipper slider to a few millimetres above the lowest black closure belt, with the top secured. Show a wider area of her upper chest and more natural cleavage while maintaining opaque sportswear fully covering both breasts, with no exposed nipples, no areola, no underboob, no nudity or see-through fabric. Keep the garment realistic, supportive, finely stitched and snug with natural fabric tension. Reposition the inner orange vest edges and strap naturally to frame the new broad V. This is a thrilling elite watersports action photograph. Keep everything else as in the original: her exact mature face, expression, goggles, orange helmet, auburn braid and sunlit flyaways, body proportions, pose, arms, gloves on handlebar, orange watercraft, crisp white spray, green islands, orange buoy, water and light. Leave all landscape empty on the left for an overlay. Preserve the same wide framing and subject size, do not zoom in. No text or graphics.

</details>

<details><summary>Исходный промпт</summary>

Edit the supplied photoreal wide 16:9 ocean racing photograph to replace the athlete on the right with one original professional female athlete about 30 years old, athletic and curvy with a full figure. She has distinctly copper ginger red hair, tightly woven in one long, thick and clearly recognizable three-strand braid whipping to the right in a graceful upward curve above her shoulder. Visible auburn and golden flyaway wisps catching the sun, small dark hair tie, whole braid in frame. A confident focused adult woman's face, clear hazel eyes and light freckles, wind and water spray on her cheek. An open-face, low-profile orange and graphite watersports helmet and clear sports goggles, face fully visible. Her tangerine high-performance buoyancy vest with technical black straps and shoulder padding is partly unzipped at the top over an opaque, fitted, black V-neck zip-front athletic top. Modest natural décolletage, fully covered bust, appropriate professional racing clothing. Both hands in black gloves firmly on the handlebars, looking ahead toward the course on her left, leaning dynamically into the same turn. Preserve the exact orange jet ski, realistic splashing sea with brilliant natural sunlight, emerald tropical karst cliffs, little distant orange buoy and room for the menu on the left. Position her head about 70 percent across and 25 percent down, leave space to right of helmet for the flying copper braid. Keep the rider and jet ski large. Stunning vivid, authentic editorial sports action photograph by a professional photographer from a chase boat with a fast shutter speed, natural skin and material texture, realistic anatomically correct grip, not a render or illustration. Wide landscape, no text, no typography, logos, brands, numbers, watermark or UI.

</details>

Затем редактор уточнил форму выреза, а черты лица были доработаны по трём примерам, предоставленным для обложки. Исходные фотографии и адреса в проект не входят. Сходство приблизительное.

<details><summary>Уточнения</summary>

Edit the supplied photograph of the adult 30-year-old professional water sports athlete. Make a very localized, natural wardrobe edit. Her opaque black athletic bodysuit has a deeper, sleek plunging V-shaped zip neckline between two supportive black fabric panels. The central zipper sits lower at the sternum. Her bust remains securely covered on both sides by the opaque fitted fabric. Keep the high-performance technical sportswear appropriate for an editorial picture of an athlete, with the original orange life jacket and its straps over it. Fully clothed. No nudity. Otherwise keep this same exact woman with her freckles, adult features, gloves, vivid red braid flying in the wind, natural gaze on the race, helmet and clear sports goggles, hands on the orange jet ski, detailed natural colors, scenery, background, composition, proportions, dramatic white water spray and jet ski unchanged. Maintain image quality and authentic professional sports photography, very clear natural details, exact same wide framing, full 16:9 horizontal landscape, absolutely no zoom, no text, brands, numbers, UI or watermark.

Create a realistic sports action photo, using image 1 as the exact full-width composition of this shot. In that photograph, change the face of the adult athlete with the orange helmet to closely resemble the adult woman in reference images 2, 3 and 4. Use the three photographs specifically for her facial features, natural face proportions and expression, including the distinctive profile, softly oval long face, arched dark brows, dark almond-shaped eyes, straight defined nose, gently rounded chin, and natural closed lips with a slight confident smile. Keep the rider a mature adult woman, late twenties to thirties. Integrate the likeness into the lighting of the scene, with clear transparent sports glasses that do not obscure her features. Keep the same flowing single copper-red braid, orange protective helmet, black opaque athletic wetsuit and orange flotation vest, race gloves, hands on the throttle, athletic riding posture leaning into the turn. Fully clothed professional athlete, editorial racing picture. Preserve the glossy wet orange personal watercraft, brilliant translucent flying sea spray, natural rich blue water and empty dark cliffs on the left as negative space. Maintain lifelike sports photography with very fine details. No other people or objects from the portrait references, no text, brands, numbers, watermark or interface. Landscape 16:9 edge to edge, same wide framing as image 1.

A localized sports gear correction to the professional adult athlete's outfit in image one. Preserve the exact same adult woman in image one, her face, natural smile, features, goggles, orange helmet, copper braid and pose with the same exact daylight and composition. Use the second image ONLY as the exact reference for the cut and athletic fit of her black sports top under the orange racing vest. The previous edit accidentally zipped her top too high. Restore the original fitted low V-neck cut of the black athletic top as in image 2 with the center zip pull right at the lower vest strap, and the original full-figured athletic silhouette. Keep the opaque fabric fully supportive, fully clothed, natural, non-explicit, professional racing apparel. No nudity. Make no changes outside the clothing. Keep the first photo's wide landscape composition with the woman and the orange jet ski on the right, dark cliffs on the left, orange buoy, water and sparkling white spray in focus, high resolution and photographic realism. No text or branding, edge to edge, 16:9 horizontal photo.

</details>

## Трассы и гидроциклы

| Трасса | Кадр, модель и окраска | Вторая съёмка |
| --- | --- | --- |
| Бухта дракона | [001](./covers/001.avif) · Apex 03 · Киберволна | [101](./covers/101.avif) · Surge 01 · Лазурь |
| Коралловые рифы | [002](./covers/002.avif) · Reactor V · Магма | [102](./covers/102.avif) · Tornado X · Скат |
| Лазурная гавань | [003](./covers/003.avif) · Falcon Evo · Бронза | [103](./covers/103.avif) · Firefly RS · Киберволна |
| Мангровые протоки | [004](./covers/004.avif) · Sidewind · Мандарин | [104](./covers/104.avif) · Mako RX · Магма |
| Красный каньон | [005](./covers/005.avif) · Zen Turbo · Прибой | [105](./covers/105.avif) · Cyclone · Бронза |
| Золотые дюны | [006](./covers/006.avif) · Flash 90 · Кракен | [106](./covers/106.avif) · Kestrel R · Мандарин |
| Сосновый пролив | [007](./covers/007.avif) · Ignition · Лайм | [107](./covers/107.avif) · Polar V · Прибой |
| Гранитный фьорд | [008](./covers/008.avif) · Vector 02 · Маракуйя | [108](./covers/108.avif) · Quasar Z · Кракен |
| Ледяные врата | [009](./covers/009.avif) · Typhoon · Лунный парус | [109](./covers/109.avif) · Nimble RS · Лайм |
| Китовый залив | [010](./covers/010.avif) · Eclipse · Ультрафиолет | [110](./covers/110.avif) · Onyx DR · Маракуйя |
| Остров вулкана | [011](./covers/011.avif) · Tracer S · Косатка | [111](./covers/111.avif) · Riptide · Лунный парус |
| Северное сияние | [012](./covers/012.avif) · Impulse GT · Сверхновая | [112](./covers/112.avif) · Ghost 500 · Ультрафиолет |
| Солнечная марина | [013](./covers/013.avif) · Surfer GT · Полярная ночь | [113](./covers/113.avif) · Rocket R · Косатка |
| Стальной порт | [014](./covers/014.avif) · Ember GR · Спектр | [114](./covers/114.avif) · Tundra LT · Сверхновая |
| Неоновый рейд | [015](./covers/015.avif) · Surge 01 · Лёд | [115](./covers/115.avif) · Orca XR · Полярная ночь |
| Океанский финал | [016](./covers/016.avif) · Tornado X · Красный пульс | [116](./covers/116.avif) · Tempest · Спектр |
| Жемчужный атолл | [017](./covers/017.avif) · Firefly RS · Мираж | [117](./covers/117.avif) · Blaze ZR · Лёд |
| Бухта парусов | [018](./covers/018.avif) · Mako RX · Коралл | [118](./covers/118.avif) · Raptor 7 · Красный пульс |
| Изумрудная дельта | [019](./covers/019.avif) · Cyclone · Северный лёд | [119](./covers/119.avif) · Viper Neo · Мираж |
| Каменный веер | [020](./covers/020.avif) · Kestrel R · Пламя | [120](./covers/120.avif) · Kite S · Коралл |
| Кедровое озеро | [021](./covers/021.avif) · Polar V · Чемпион | [121](./covers/121.avif) · Impulse GT · Бирюзовый риф |
| Медное ущелье | [022](./covers/022.avif) · Quasar Z · Сакура | [122](./covers/122.avif) · Surfer GT · Кобальт |
| Тихие заводи | [023](./covers/023.avif) · Nimble RS · Посейдон | [123](./covers/123.avif) · Ember GR · Графит |
| Долина ветров | [024](./covers/024.avif) · Onyx DR · Роза ветров | [124](./covers/124.avif) · Surge 01 · Шторм |
| Белые террасы | [025](./covers/025.avif) · Riptide · Бирюзовый риф | [125](./covers/125.avif) · Tornado X · Лазурь |
| Соляная коса | [026](./covers/026.avif) · Ghost 500 · Кобальт | [126](./covers/126.avif) · Firefly RS · Скат |
| Мыс маяков | [027](./covers/027.avif) · Rocket R · Графит | [127](./covers/127.avif) · Mako RX · Киберволна |
| Янтарные арки | [028](./covers/028.avif) · Tundra LT · Шторм | [128](./covers/128.avif) · Cyclone · Магма |
| Ледниковое озеро | [029](./covers/029.avif) · Orca XR · Лазурь | [129](./covers/129.avif) · Kestrel R · Бронза |
| Медвежий мыс | [030](./covers/030.avif) · Tempest · Скат | [130](./covers/130.avif) · Polar V · Мандарин |
| Синий ледокол | [031](./covers/031.avif) · Blaze ZR · Лайм | [131](./covers/131.avif) · Quasar Z · Прибой |
| Полюс звёзд | [032](./covers/032.avif) · Raptor 7 · Маракуйя | [132](./covers/132.avif) · Nimble RS · Кракен |
| Город мостов | [033](./covers/033.avif) · Viper Neo · Лунный парус | [133](./covers/133.avif) · Onyx DR · Лайм |
| Грузовые доки | [034](./covers/034.avif) · Kite S · Ультрафиолет | [134](./covers/134.avif) · Riptide · Маракуйя |
| Колесо удачи | [035](./covers/035.avif) · Boreal · Косатка | [135](./covers/135.avif) · Ghost 500 · Лунный парус |
| Лазерный канал | [036](./covers/036.avif) · Nova X1 · Сверхновая | [136](./covers/136.avif) · Rocket R · Ультрафиолет |
| Чёрный пляж | [037](./covers/037.avif) · Helix V6 · Полярная ночь | [137](./covers/137.avif) · Tundra LT · Косатка |
| Пепельный порт | [038](./covers/038.avif) · Arrow Pro · Спектр | [138](./covers/138.avif) · Orca XR · Сверхновая |
| Огненная кальдера | [039](./covers/039.avif) · Puma RX · Лёд | [139](./covers/139.avif) · Tempest · Полярная ночь |
| Громовая гряда | [040](./covers/040.avif) · Spectre 8 · Красный пульс | [140](./covers/140.avif) · Blaze ZR · Спектр |
| Остров орхидей | [041](./covers/041.avif) · Mako RX · Мираж | [141](./covers/141.avif) · Raptor 7 · Лёд |
| Затонувший лес | [042](./covers/042.avif) · Cyclone · Коралл | [142](./covers/142.avif) · Viper Neo · Красный пульс |
| Скалы чаек | [043](./covers/043.avif) · Kestrel R · Северный лёд | [143](./covers/143.avif) · Kite S · Мираж |
| Остров мельниц | [044](./covers/044.avif) · Polar V · Пламя | [144](./covers/144.avif) · Boreal · Коралл |
| Лунная лагуна | [045](./covers/045.avif) · Quasar Z · Чемпион | [145](./covers/145.avif) · Nova X1 · Северный лёд |
| Золотая регата | [046](./covers/046.avif) · Nimble RS · Сакура | [146](./covers/146.avif) · Helix V6 · Пламя |
| Каньон шаров | [047](./covers/047.avif) · Onyx DR · Посейдон | [147](./covers/147.avif) · Arrow Pro · Чемпион |
| Северный дозор | [048](./covers/048.avif) · Riptide · Роза ветров | [148](./covers/148.avif) · Puma RX · Сакура |
| Ночной экспресс | [049](./covers/049.avif) · Ghost 500 · Бирюзовый риф | [149](./covers/149.avif) · Spectre 8 · Посейдон |
| Корона морей | [050](./covers/050.avif) · Rocket R · Кобальт | [150](./covers/150.avif) · Apex 03 · Роза ветров |
| Санторини | [051](./covers/051.avif) · Tundra LT · Графит | [151](./covers/151.avif) · Reactor V · Киберволна |
| Наксос | [052](./covers/052.avif) · Orca XR · Шторм | [152](./covers/152.avif) · Falcon Evo · Магма |
| Родос | [053](./covers/053.avif) · Tempest · Лазурь | [153](./covers/153.avif) · Sidewind · Бронза |
| Миконос | [054](./covers/054.avif) · Blaze ZR · Скат | [154](./covers/154.avif) · Zen Turbo · Мандарин |
| Крит | [055](./covers/055.avif) · Raptor 7 · Киберволна | [155](./covers/155.avif) · Flash 90 · Прибой |
| Берген | [056](./covers/056.avif) · Viper Neo · Магма | [156](./covers/156.avif) · Ignition · Кракен |
| Гейрангер | [057](./covers/057.avif) · Kite S · Бронза | [157](./covers/157.avif) · Vector 02 · Лайм |
| Тромсё | [058](./covers/058.avif) · Boreal · Мандарин | [158](./covers/158.avif) · Typhoon · Маракуйя |
| Лофотены | [059](./covers/059.avif) · Nova X1 · Прибой | [159](./covers/159.avif) · Eclipse · Лунный парус |
| Ставангер | [060](./covers/060.avif) · Helix V6 · Кракен | [160](./covers/160.avif) · Tracer S · Ультрафиолет |
| Антигуа | [061](./covers/061.avif) · Arrow Pro · Полярная ночь | [161](./covers/161.avif) · Orca XR · Косатка |
| Барбадос | [062](./covers/062.avif) · Puma RX · Спектр | [162](./covers/162.avif) · Tempest · Сверхновая |
| Ямайка | [063](./covers/063.avif) · Spectre 8 · Лёд | [163](./covers/163.avif) · Blaze ZR · Полярная ночь |
| Сент-Люсия | [064](./covers/064.avif) · Apex 03 · Красный пульс | [164](./covers/164.avif) · Raptor 7 · Спектр |
| Кюрасао | [065](./covers/065.avif) · Reactor V · Мираж | [165](./covers/165.avif) · Viper Neo · Лёд |
| Комо | [066](./covers/066.avif) · Falcon Evo · Коралл | [166](./covers/166.avif) · Kite S · Красный пульс |
| Лугано | [067](./covers/067.avif) · Sidewind · Северный лёд | [167](./covers/167.avif) · Boreal · Мираж |
| Блед | [068](./covers/068.avif) · Zen Turbo · Пламя | [168](./covers/168.avif) · Nova X1 · Коралл |
| Гарда | [069](./covers/069.avif) · Flash 90 · Чемпион | [169](./covers/169.avif) · Helix V6 · Северный лёд |
| Леман | [070](./covers/070.avif) · Ignition · Сакура | [170](./covers/170.avif) · Arrow Pro · Пламя |
| Бора-Бора | [071](./covers/071.avif) · Vector 02 · Посейдон | [171](./covers/171.avif) · Puma RX · Чемпион |
| Тахити | [072](./covers/072.avif) · Typhoon · Роза ветров | [172](./covers/172.avif) · Spectre 8 · Сакура |
| Фиджи | [073](./covers/073.avif) · Eclipse · Бирюзовый риф | [173](./covers/173.avif) · Apex 03 · Посейдон |
| Самоа | [074](./covers/074.avif) · Tracer S · Кобальт | [174](./covers/174.avif) · Reactor V · Роза ветров |
| Вануату | [075](./covers/075.avif) · Impulse GT · Графит | [175](./covers/175.avif) · Falcon Evo · Бирюзовый риф |
| Хаконе | [076](./covers/076.avif) · Surfer GT · Шторм | [176](./covers/176.avif) · Sidewind · Кобальт |
| Окинава | [077](./covers/077.avif) · Ember GR · Лазурь | [177](./covers/177.avif) · Zen Turbo · Графит |
| Кобе | [078](./covers/078.avif) · Surge 01 · Скат | [178](./covers/178.avif) · Flash 90 · Шторм |
| Йокогама | [079](./covers/079.avif) · Tornado X · Киберволна | [179](./covers/179.avif) · Ignition · Лазурь |
| Токио | [080](./covers/080.avif) · Firefly RS · Магма | [180](./covers/180.avif) · Vector 02 · Скат |
| Акаба | [081](./covers/081.avif) · Boreal · Бронза | [181](./covers/181.avif) · Typhoon · Лайм |
| Дахаб | [082](./covers/082.avif) · Nova X1 · Мандарин | [182](./covers/182.avif) · Eclipse · Маракуйя |
| Хургада | [083](./covers/083.avif) · Helix V6 · Прибой | [183](./covers/183.avif) · Tracer S · Лунный парус |
| Джидда | [084](./covers/084.avif) · Arrow Pro · Кракен | [184](./covers/184.avif) · Impulse GT · Ультрафиолет |
| Суэц | [085](./covers/085.avif) · Puma RX · Лайм | [185](./covers/185.avif) · Surfer GT · Косатка |
| Барилоче | [086](./covers/086.avif) · Spectre 8 · Маракуйя | [186](./covers/186.avif) · Ember GR · Сверхновая |
| Вальдес | [087](./covers/087.avif) · Apex 03 · Лунный парус | [187](./covers/187.avif) · Surge 01 · Полярная ночь |
| Чилоэ | [088](./covers/088.avif) · Reactor V · Ультрафиолет | [188](./covers/188.avif) · Tornado X · Спектр |
| Пунта-Аренас | [089](./covers/089.avif) · Falcon Evo · Косатка | [189](./covers/189.avif) · Firefly RS · Лёд |
| Ушуая | [090](./covers/090.avif) · Sidewind · Сверхновая | [190](./covers/190.avif) · Mako RX · Красный пульс |
| Мальдивы | [091](./covers/091.avif) · Zen Turbo · Северный лёд | [191](./covers/191.avif) · Cyclone · Мираж |
| Занзибар | [092](./covers/092.avif) · Flash 90 · Пламя | [192](./covers/192.avif) · Kestrel R · Коралл |
| Сейшелы | [093](./covers/093.avif) · Ignition · Чемпион | [193](./covers/193.avif) · Polar V · Северный лёд |
| Маврикий | [094](./covers/094.avif) · Vector 02 · Сакура | [194](./covers/194.avif) · Quasar Z · Пламя |
| Реюньон | [095](./covers/095.avif) · Typhoon · Посейдон | [195](./covers/195.avif) · Nimble RS · Чемпион |
| Лиссабон | [096](./covers/096.avif) · Eclipse · Роза ветров | [196](./covers/196.avif) · Onyx DR · Сакура |
| Стокгольм | [097](./covers/097.avif) · Tracer S · Бирюзовый риф | [197](./covers/197.avif) · Riptide · Посейдон |
| Сингапур | [098](./covers/098.avif) · Impulse GT · Кобальт | [198](./covers/198.avif) · Ghost 500 · Роза ветров |
| Рейкьявик | [099](./covers/099.avif) · Surfer GT · Графит | [199](./covers/199.avif) · Rocket R · Бирюзовый риф |
| Монако | [100](./covers/100.avif) · Ember GR · Шторм | [200](./covers/200.avif) · Tundra LT · Кобальт |
| Вильнюс | [201](./covers/201.avif) · Flash 90 · Графит | [211](./covers/211.avif) · Tornado X · Полярная ночь |
| Каунас | [202](./covers/202.avif) · Ignition · Шторм | [212](./covers/212.avif) · Firefly RS · Спектр |
| Паневежис | [203](./covers/203.avif) · Vector 02 · Лазурь | [213](./covers/213.avif) · Mako RX · Лёд |
| Алитус | [204](./covers/204.avif) · Typhoon · Скат | [214](./covers/214.avif) · Cyclone · Красный пульс |
| Друскининкай | [205](./covers/205.avif) · Eclipse · Киберволна | [215](./covers/215.avif) · Kestrel R · Мираж |
| Тракай | [206](./covers/206.avif) · Tracer S · Магма | [216](./covers/216.avif) · Polar V · Коралл |
| Шяуляй | [207](./covers/207.avif) · Impulse GT · Бронза | [217](./covers/217.avif) · Quasar Z · Северный лёд |
| Зарасай | [208](./covers/208.avif) · Surfer GT · Мандарин | [218](./covers/218.avif) · Nimble RS · Пламя |
| Паланга | [209](./covers/209.avif) · Ember GR · Прибой | [219](./covers/219.avif) · Onyx DR · Чемпион |
| Клайпеда | [210](./covers/210.avif) · Surge 01 · Кракен | [220](./covers/220.avif) · Riptide · Сакура |
