# Обложка Sea Stack Sprint

Актуальная версия сохраняет взрослую гонщицу, её косу и композицию гонки. Убран слой с рукавами. Руки открыты, на спортсменке оранжево-чёрный жилет с широким V-образным вырезом. Формат фона — WebP, 1672 × 941. Подключение идёт через styles/menu.css и предварительную загрузку в index.html. Меню и надпись assets/wordmark.svg расположены отдельно от фотографии.

## Гонщица

[rider.webp](./rider.webp) — фон главного меню. Обложка подготовлена с помощью встроенного image_gen. Изображение преобразовано в WebP. Редактирование этой обложки не требовало кредитов OpenArt.

### Шрифты и материалы

Словесный знак [wordmark.svg](../wordmark.svg) состоит из кривых на основе [Racing Sans One](https://fontsource.org/fonts/racing-sans-one) и [Yellowtail](https://fontsource.org/fonts/yellowtail). Названия режимов в меню набраны Exo 2 SemiBold Italic с весом 600. Для него подключены локальные файлы [кириллицы](../fonts/exo-2-cyrillic-600-italic.woff2) и [латиницы](../fonts/exo-2-latin-600-italic.woff2). Подписи и пояснения используют Golos Text с весом 500–600. Для заголовков, номеров и сумм используется Russo One. Файлы шрифтов и лицензии хранятся в [fonts](../fonts/). Сеть при запуске не нужна.

Локальная текстура [rider-face.js](../materials/rider-face.js) проецируется на геометрию [головы](../../src/craft/portrait.js). Она подготовлена по портрету гонщицы с обложки. Положение век задаётся [отдельной сеткой](../../src/craft/eyelids.js). Пряди и фактуру кожи формирует [rider-material.js](../../src/render/rider-material.js). Движение косы рассчитывается в [braid.js](../../src/craft/braid.js).

### Материалы OpenArt

По согласованию с пользователем в Personal Project сделаны четыре изображения GPT Image 2.5 Sunburst. Первая иллюстрация стоила 10 кредитов. Позже для моделирования головы подготовлены ещё три материала по 10 кредитов каждый. Всего израсходовано 40 из 46 кредитов. После последней генерации оставалось 6. Это стоимость конкретных заданий, она зависит от настроек.

Портрет, волосы и поверхность кожи использованы как ориентиры формы, оттенков и направления прядей. На результатах есть водяные знаки, на портрете знак проходит через глаза. Эти изображения не накладываются на персонажа. Публичные ссылки и данные аккаунта в игру не включены. Из проекта убраны галерея и её локальные иллюстрации. Остаётся единственная обложка, без отдельного экрана рисунков.

### Этапы работы над обложкой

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
