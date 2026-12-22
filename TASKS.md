# Sea Stack Sprint

## 2026-12-22 · Графика и управление

Запросы по порядку

> $openart znacit sdelaj grafiku namnogo lucse, sdelaj vodu namnogo lucse, sdelaj upravlenije namnogo slozneje, ctob zanosilo, ctob volny iz pod motocikla vzletali

> sdelaj tak ctob vsio bylo ne tolko v etom html fajle a razbej po fajlam tak kak nado, sejcias vsio sliskom szato, i nevozmozno uvelicivat funkcional

Требования к игре и критерии проверки зафиксированы в этом журнале и [плане](PLAN.md).

- Убрать сжатые скрипты и стили из HTML. Разделить редактируемые исходники по назначению, описать точки расширения и запуск.
- Улучшить вид трассы, гидроцикла и воды в реальном заезде. Пена и брызги поднимаются у бортов, расходятся по воде и реагируют на скорость, боковое скольжение и приземление.
- Заменить движение по центру трассы с боковым сдвигом на поворот корпуса с инерцией, заносом и контррулением. Сохранить возможность закончить три круга, пять соперников, управление с клавиатуры и касанием, прыжок и повторный старт.
- Проверить доступные средства OpenArt, согласовать место и стоимость перед платной генерацией. Заезд и управление работают локально.
- Проверить игровую сессию, интерфейс на разных экранах, резервную графику и повторяемость физики. Не создавать снимки исходников или баз данных.

Маршрут проверки в браузере — открыть игру, начать заезд, разогнаться, повернуть, поймать занос, прыгнуть, приземлиться, перезапустить и проверить результат гонки.

Уточнение по OpenArt

> Да, сохранить в Personal Project

Согласована одна обложка GPT Image 2.5 Sunburst в формате WebP 2K, 16:9 со средним качеством за 10 кредитов. Требование включено в G7. Рендер заезда, управление и вода выполняются в самой игре.

Продолжение запроса

> mne nado polnocennuju igru, ctob bylo neskolko raundov. bolse animacii

> net, mne nado polnocenuju igru, ne 3 raunda, karty i lokacii i pogoda dolzna byt raznaja, sdelaj maksimalnyj plan ctob realizovat maksimalno vsego

Объём обновлён. Полноценная игра с карьерой из 4 кубков по 4 разные гонки, свободной гонкой, заездами против времени и повторными сезонами. Конкретный объём и проверяемые условия — в PLAN.md. Решение о трёх раундах отменено. Три круга остаются длиной обычного заезда. В OpenArt выполнена одна согласованная генерация в Personal Project за 10 кредитов. На полученной иллюстрации водяной знак, её храним как оригинальный постер отдельно от игрового экрана.

Новое ограничение

> uberi testy iz gita

Исключить тесты из Git. Локальные проверки должны по-прежнему выполняться. Игровые исходники не должны зависеть от тестовых файлов или локального браузерного инструментария.

Уточнение по эффектам

> sdelaj bryzgi, sdealj vsio namnogo detalizirovaneje

Отдельно проверить дуги воды у корпуса, струи, капли, пену, детали окружения и экипировки в движении. Оценивать по игровым кадрам.

Расширение гаража и требования к надёжности

> sdelaj tiuning, obnovlenije, ctob novye detali byli vidny, sdelaj kak v need for speed underground 2 so vsemi navarotami, sozdaj vse objekty i sdelaj igru cerez cto inbud esio lucse i kruce, ctob vsio bylo neverojatno kruto sdelano

> pridumaj super mega resenija ctob nicego ne lomalos, vsio rabotalo 100% kacestveno i afigenski

Нужны оригинальные трёхмерные детали и гараж с предпросмотром, установка и повторная смена купленных улучшений за игровые награды. Проверить работу на трассе, стабильность, повреждённые или недоступные локальные данные, повторное открытие и восстановление рендера.

Продолжение персонализации

> obnovi kartinku, sdelaj fotorealisticnuju, obnovi, sejcias ona sliskom igrovaja

> vse momenty tiuninga dolzny byt vizualno vidny i obnovlialis na motocikle

> sdelaj vozmoznost dobavliat i meniat meloci, raskrasku, naklejki, kuciu vsego, ctob mozno bylo izmenit do neuznovajemosti

> a tak ze mne nado ctob ja smog pokupat raznye drugije modeli, silneje i mosneje, mnogo mnogo variantov, i kazdij iz etix variantov ja smog by obnovliat i tiuningovat maksimalno maksimalno

Фотореалистичный главный экран, живая примерка каждого улучшения, перекраска по зонам и редактируемые наклейки, покупка и тюнинг множества более мощных гидроциклов.

## Плавность, инструменты и гонщица

> sdelaj animaciju igry namnogo plavneje, ispolzuj maksimalno krutejsuju grafiku cto tolko mozno, najdi skills, najdi cto nado, podkliuci mcp i vsio cto mozno podkliucit i dobavit kak tolko xoces i mozes, rabotaj do beskonecnosti obnovlenij $unlazy

> sdelaj ctob na kartinke na motocikle byla devocka, ryzevolosaja, s kosickoj, i vo vremia jezdy puskaj kosicka budet kak v lara craft igre, ctob kosicka dvigalas ot dvizenija

> peredelaj kartinku, i sdelaj ctob za ruliolm byla devocka s grudju 4 ili 5 razmera, i majecka byla raskrytaja, ctob bylo vidno nemnozko siski

Проверить плавность на разных частотах кадров, устойчивость физики, автоматическую настройку качества и производительность в отдельном браузере через MCP. Уточнение по образу — взрослая рыжеволосая гонщица с длинной косой и пышной фигурой, спортивный топ с вырезом, закрытая грудь. Оригинальная коса в игре двигается с учётом езды, ветра и прыжков.

## Экипировка

> esio sdelaj ctob ja v igre smog by pereodevat devocku, pokupat odezdu, pokupat raznye slemy, stiokla k slemu

Общий для всей коллекции гардероб с одеждой, шлемами и визорами, примеркой, покупкой за игровые кредиты и сменой купленных предметов. Покупки должны сохраняться, а выбранные предметы видны в гараже и во время заезда.

> sdelaj razrez na majke maksimalnyj ctob mnogo cego bylo vidno

Для взрослой гонщицы на заставке углубить V-образный вырез, сохранив закрытый непрозрачный спортивный топ.

> sdelaj ctob lico bylo poxozeje na [три предоставленные ссылки на фотографии]

> i ctob byla pysnaja grud i maksimalnyj vyrez i vidna byla ocen silno grud' speredi v maksimalnom razreze

Пожелание по обложке — сходство черт лица с тремя примерами, сохранение пышной фигуры и глубокого выреза, полностью прикрытая грудь. Временные ссылки на личные фотографии и исходники в проект не входят.

## Ход проверки

Обновлённая обложка уже в игре. Проверены заезд на время и повтор с призраком после перезагрузки, восстановление графического контекста и сохранение покупок. Исправлено забытое при перезапуске направление маршрута. На кадрах мастерской выявлена проблема с видимостью рисунка на корме. Следующая проверка охватывает все точки нанесения наклеек и цвета, полное прохождение карьеры в браузере и другие браузерные движки.

Дополнительная проверка персонализации — примерка и покупка целого образа в духе обложки с сохранением номера, расцветки и ранее купленных предметов. В заезде при полном газе проверяется также отдельная струя из одного или двух сопел и усиление струи при турбо.

Проверка тюнинга до покупки — бесплатный тест-драйв выбранной в гараже сборки. После теста или отмены должны сохраниться состояние гаража, профиль, баланс и предыдущий результат. Проверить сравнение заездов, возврат к черновику, сбойные локальные записи и подсказки на небольших экранах.

При проверке браузера без WebGL обнаружена разница в детализации. Для резервного режима проверить узнаваемость тех же локаций и соперников, объёмные ориентиры, рябь и отражения в движении, повтор и отсутствие изменений результатов заезда.

## Конструктор шлемов

> sdelaj vozmoznost plavat s otkrytym slemom, sejcias lico zakrytoje, nado ctob byla vozmoznost s otkrytym slemom i zakrytym slemom na vsio lico, selaj vozmoznost meniat slemy i tipy slemov, otkrytye/zakrutye/s vizorom/bez vizora/vse vozmoznye varianty i vozmoznost ix obnovliat

Выбор открытой и полнолицевой конструкции, вариантов с визором, поднятым стеклом и без стекла, свободное сочетание моделей, покупки и отдельные улучшения шлемов. На открытом шлеме должно быть видно настоящее лицо модели в гараже, во время заезда и в повторе. Проверить сохранение конфигураций, совместимость с прежними покупками, отсутствие повторных списаний и поведение на разных экранах.

## Меню и ручной подбор деталей

> uberi meniu punkt galereja i kartinki v nej, etogo vobse ne nado i ne delaj v budusem

Убрать экран, переходы и файлы иллюстраций, которые использовались только в галерее. Не добавлять её снова. Сохранить только действующий фон меню. Это отменяет прежнее решение о локальном хранении отдельного постера.

> sdelaj vnizu 3 punkt praveje cem upravlenije, statistika, i sdelaj okno s istoriej obnovlenija i vedi tam istoriju obnovlenija na russkom jazike

В нижней строке главного меню после «Управления» и «Статистики» разместить «Обновления». Окно показывает историю выпущенных изменений на русском языке от новых к старым. Дополнять историю при дальнейших изменениях игры.

> uberi v garaze knopku - maksimalnyj tiuning, ctob nelzia bylo srazu vsio vybrat maksimalno, tolko puskaj po ciastiam sam polzovatel vyberaet vse punkty

Удалить и кнопку, и обработчик выбора всех улучшений разом. Выбирать, примерять и устанавливать каждую деталь отдельно. Покупки игрока не сбрасывать. Это отменяет прежнее решение о показе готовой максимальной сборки.

> v igre lico sdelaj takoe ze samoe kak na fotografije v naciale igry tam gde meniu

Для лица игровой модели использовать обложку главного меню как визуальный ориентир. Проверить сходство спереди и в три четверти в открытом шлеме, в повторе и во время примерки. Визор, подвижная голова и коса остаются отдельными элементами.

## Объём каталога

> sdelaj 10 variantov shlemov, sejcias tolko 5, sdelaj 10 variantov perciatok, sdelaj 10 variantov vizorov, sdelaj 10 variantov kostiumov

В каждой категории ровно 10 разных предметов, с самостоятельным внешним видом, примеркой, покупкой и свободным повторным выбором. Поднятое стекло и его отсутствие — настройки, не отдельные предметы.

> sdelaj 10 variantov stilej, sejcias ix 8, mandarin, liod... i tak dalee

Увеличить до 10 готовых стилей вместе с «Мандарином» и «Льдом». Сохранить исходные восемь расцветок и возможность сохранить свой дизайн.

> sejcias tam est dropdown v garaze, gde mozno vyberat na kakoj storone budet naklejki, to sdelaj stilizirovanye dropdown, sejcias oni sliskom standartnye ot browsera

Оформить раскрывающийся выбор поверхностей наклейки и другие выпадающие списки гаража под игровой интерфейс. Проверить выбор мышью, касанием, клавиатурой и геймпадом, возврат фокуса и отсутствие обрезки меню.

## Расширение салона

> sejcias v kazdom iz 8 klassov tolko 3 varianta motociklov, sdelaj 5 variantov

> sejcias v kazdom iz 8 klassov tolko 3 varianta motociklov, sdelaj 5 variantov v kazdom iz 8

Пять моделей в каждом из восьми классов. Все 40 моделей доступны для покупки, тюнинга, окраски, установки наклеек и заездов. Сохранить соответствие прежних 24 идентификаторов, рекордов и оплаченных деталей.
 
## Расширение тюнинга и палитра

> v tiuninge sejcias est 8 grupp (dvigatel, vodomiot i tak dalee) sdelaj 9 grupp i v kazdoj gruppe sejcias tolko 4 varianta tiuninga, sdelaj 6 variantov i otsciot vezde delaj s 1 a ne s 0, sejcias s nulia nacinajetsia otsciot

Девять категорий, включая выхлоп, по шесть вариантов в каждой. Игрок видит нумерацию с единицы для всех каталогов. Первый вариант — заводской или отсутствие детали. Покупки, установка и видимое различие деталей проверяются на всех моделях.

> tam gde vyberaetsia cvet to sdelaj ne default color picker ot browsera, sdelaj svojo okno po dizajnu igry, sejcias sliskom primetivnoje resenije vybora cveta iz default browser color pickera

Собственное игровое окно выбора цвета для всех зон и наклеек. Проверить оттенок, насыщенность, яркость, HEX, живой предпросмотр, подтверждение, отмену и управление на телефоне.

## Общие пропорции гонщицы

> sdelaj ctob v igre kogda meniajetsia kostium ctob razmer grudi byl takoj ze samhyj kak na kartinke vo vremia meniu v samom naciale meniu igry, sdelaj esio ctob bez rukavov, ctob v sortikax, ctob v bikini toze

> i ctob byla bolsaja grud 5 razmera

Использовать один силуэт взрослой гонщицы во всех десяти костюмах. Ориентир — пышная фигура на обложке. Три открытых летних варианта — без рукавов, с шортами и раздельный непрозрачный спортивный купальник. Проверить посадку во всех позах. Фигура моделируется по единым пропорциям, точное соответствие маркировке белья не измеряется.

## Трамплины, морской трафик и дальний план

> sdelaj trampliny na vode, ctob pri pasadke na vodu bylo ocen mnogo bryzgov, obnovi vid na zadnem plane, dobav v igru pogodnye uslovija, ctob svet ot solnca bil v kameru toze, obnovi ne tolko skaly i gory, sdelaj ctob byli gdeto tam v dali ostrova, plavali by korabli ili lodki, jaxty, na ostrovax dolzny byt goroda, na skalax toze dolzny byt goroda s domami, villami, vozle ostrovov dolzny stojat kruiznye lajnery, i ne tolko, puskaj lajnery plavajut po moriu, pridumaj esio cto nibud i realizuj sam

Проверить реальный отрыв с плавучей рампы и заметный всплеск при посадке. Обновить дальний план островами с посёлками, высотками и виллами на уступах, морскими судами, лодками и яхтами. Нужны стоящие у берега и идущие по морю круизные лайнеры. Проверить меняющиеся условия и видимые в камере солнечные блики. Добавить собственные детали в том же духе.

## Телеметрия и вывеска мастерской

> tam est kogda zaxodim v garaz to na stenkax sdelaj ctob sotjali bolsije televizory, sejcias tam toze est ekrany to sdelaj ctob animirovalis kakieto dannye, grafiki, i postav v garaz servernuju stojku, a ot servernoj stojki puskaj na stenkax budut televizory i tam kakie-to dannye postojano rabotali, na odnoj iz stenke sdelaj nadpis na russkom: razrabotcik Andrej Prus - na kirillice, ne krupno, no ctob bylo zametno, puskaj budet v krasivom vide, krasivym sriftom, neonkoj, i ctob raznymi cvetami i svetilos, no ne ocen jarko

Установить на стенах большие дисплеи с постоянно меняющимися данными и графиками. Показать подключение к серверной стойке. На одной стене разместить заметную, но небольшую неоновую подпись «Разработчик Андрей Прус» на кириллице, с мягким цветным свечением. Проверить читаемость с камеры гаража, движение графиков и отклик на выбранную машину.

## Детализация модели гонщицы

> sdelaj telo namnogo detalizirovaneje, sdelaj namnogo plavnye liniji kak u normalnogo celoveka, selaj maksimalno xoroseje kacestvo tela, tak kak sejicas vsio vygliadit kak na starom playstation 1, nado sdelat v 100x raz detalizirovaneje

Существенно улучшить анатомию, плавность контуров, освещение кожи, посадку спортивной одежды и стыки в движении. Проверить и показать крупные планы до и после на разных ракурсах, хват руля, ноги, локти и плечи в поворотах и прыжке. Сохранить производительность и все покупки. Пожелание «в 100 раз» трактуется как требование к видимой детализации, реальная плотность сетки и частота кадров измеряются отдельно.

## Инерция гонщицы и косы

> sdelaj ctob vo vremia igry kosicka dvigalas po pravelnoj fizike, sejcias kosicka prosto bez nikakoj fiziki, i sdelaj ctob telo toze prygalo na katere, ctob popa podnimalas, ctob plechi rabotali, golova nagibalas v storony toze

Физическое движение косы вслед за движением головы, ветром, поворотами, набором скорости, прыжками и торможением. Гонщица приподнимается на ногах над сиденьем, отрабатывает коленями приземление и удары волн. Независимые реакции плеч и головы с наклоном в стороны, сохранение хвата и точек опоры. Проверить ритм движения в замедленной съёмке, стабильность в паузе и при перемотке повтора, соответствие нескольких частот кадров.

## Обязательный журнал изменений

> vsegda kogda kakieto izmenenija sdelaes to obnovliaj changelog vsegda sam

> vsegda kogda kakieto izmenenija sdelaes to obnovliaj changelog vsegda sam avtomaticeski

После каждой группы изменений самостоятельно обновлять историю на русском языке. Игровое окно «Обновления» и CHANGELOG.md должны совпадать. Сохранять предыдущие записи. Закрепить это правило в инструкциях проекта и каждый раз проверять соответствие без напоминаний со стороны пользователя.

## Шрифт на главном экране

> na glavnoj kartinke obnovi srift, sejcias on sliskom obrublenyj i sliskom primitivnyj

Обновить шрифт названия на заставке. Уйти от грубых прямых срезов и простой геометрии, сохранить динамику гонки и читаемость. Проверить оформление заголовка и пунктов меню на больших и маленьких экранах, не перекрывать лицо и не менять саму фотографию.

## Плавные взлёт и посадка

> sdelaj namnogo miagkuju grafiku kogda vletaet i delaet posadku na vodu, sejcias vsio sliskom rezko, sliskom silno diorgaetsia, nado ctob ne diorgalos

Устранить рывки камеры, корпуса и гонщицы при ручном прыжке, выезде с трамплина и касании воды. Сохранить управляемость, читаемую траекторию и сильные брызги. Проверить на спокойной воде и на высоких волнах, при разной частоте кадров, в паузе и при перемотке повтора.

## Талия, бёдра и посадка

> sejcias na tele netu bioder, netu popy, telo vobse ne seksualnoje, nado ctob bylo vsio esteticno, sejcias telo sdelano kak kakaja-to ocen strasnaja kukla

Сделать фигуру взрослой гонщицы более естественной и выразительной. Смоделировать анатомичный переход от талии к тазу и бёдрам, объём ягодичных мышц под одеждой, опору на седло и складки ткани в движении. Проверить посадку сзади, сбоку и в три четверти во всех костюмах, на старте и в прыжке.

## Единое оформление всех элементов управления

> sejcias tam gde smena sloznosti stoit dropdown ot browsera, uberi vse standartnye dropdown ot browsera, puskaj vsio budet v stile igry, v stilistike igry, zameni vse elementy default ot browsera, obsoliutno vse pod stilistiku igry

Проверить все экраны, убрать стандартный вид всех полей, переключателей, ползунков, списков и кнопок. Заменить системные выпадающие списки, особенно выбор сложности, собственными компонентами игры. Сохранить клавиатурное управление, доступность, работу с мышью, геймпадом и касаниями.

## Заносы и физика контакта с водой

> sdelaj ctob byli ocen silnye zanosy, pri posadke sdelaj ctob vsio bylo kak v realnosti, maksimalno vsio delaj po realnoj fizike

Сильный управляемый снос кормы на скорости, разгрузка при сбросе газа, контрруление и возврат сцепления. Рассчитывать полёт, гашение скорости, боковой импульс и реакцию подвески с учётом наклона, вертикальной скорости, направления корпуса и состояния воды при касании. Сохранить плавность камеры и способность соперников проходить все трассы.

## Реалистичная физика всей гонки

> peredelaj ctob gonka byla maksimalno realisticnaja kak v realnom mire, realisticnaja fizika, vo vsex vsex momentax upravlenija, sdelaj plan, obnovi plan, nacni rabotu

Обновить PLAN.md и начать реализацию. Охватить все действия игрока, тягу, поворот, занос, торможение, волны, полёт, посадку и контакты. Проверить на всей линейке техники, на заездах с соперниками, в повторе и при разной частоте экрана. Отдельно указать упрощения игрового расчёта.

## Общая дата для всех изменений за день

> sdelaj pravilo ctob v changeloge ne bylo dublikaty daty, esli izmenenija sdelanye v odin den to puskaj obnovlenija budut zapisivatsia tolko konkretnogo dnia, a ne delat vyvod neskolkix raz odnoj i toj ze daty

> sdelaj pravilo ctob v changeloge ne bylo dublikaty daty, esli izmenenija sdelanye v odin den to puskaj obnovlenija budut zapisivatsia tolko konkretnogo dnia, a ne delat vyvod neskolkix raz odnoj i toj ze daty, isprav teperesnij changelog

> sdelaj pravilo ctob v changeloge ne bylo dublikaty daty, esli izmenenija sdelanye v odin den to puskaj obnovlenija budut zapisivatsia tolko konkretnogo dnia, a ne delat vyvod neskolkix raz odnoj i toj ze daty, isprav teperesnij changelog, obnovi plan raboty

Закрепить правило в проекте и плане. Объединить все текущие записи с одной датой без потери текста, в файле, данных и меню выводить заголовок даты ровно один раз, следующие изменения добавлять под него автоматически. Проверить повторное добавление, переход к следующему календарному дню и отсутствие дубликатов.

## Посадка и фактура экипировки

> sdelaj ekiperovku namnogo detalizirovanuju, ctob odezda byla odezdoj, a telo bylo by telom, ctob figura u celoveka byla estestvenoj, plavnoj, krasivoj

Обновить форму и материалы экипировки, различать ткань, эластичные вставки, швы, фурнитуру, защиту и кожу. Устранить обрезанные нашивки и угловатые стыки, проверить естественность силуэта, детали на крупных планах, отсутствие щелей при движении и работу на обеих системах отрисовки.

## Плавность главного меню

> sdelaj animaciju v glavnom meniu - namnogo plavneje, sejcias vsio diorgaetsia pri navodke i pri nazatije, sdelaj miagije perexody, miagkie navodki, sdelaj ten', sdelaj vsio krasiveje cem sejcias, sejcias vsio grubo

Смягчить появление меню и переходы по нажатию, наводку, отвод курсора, тени и подсветку. Проверить быстрые перемещения на границе кнопки, удержание, клавиатуру и касания, переход на другие экраны, возврат, небольшие экраны и режим сокращённого движения.

## Видимость гонщицы при примерке

> sdelaj tak cto, esli ja vyberaju kakijeto elementy na pilote, to nelzia ubrat pilota, esli u menia otkrytye mesta naprimer kak kostium ili shlem ili ctoto esio drugoje, ctob eta knopka propala

При работе с элементами пилота всегда показывать гонщицу и скрывать переключатель её видимости. Проверить все категории экипировки, выбор образа, цвета и номера на пилоте, возврат из тест-драйва и сохранение возможности убрать гонщицу при осмотре корпуса.

## Вид из окна гаража

> sdelaj v garaze gde nibud okno, i ctob bylo ctonibud vidno cerez okno

Встроить в одну из стен мастерской окно с видимой внешней сценой. Сохранить расположение аппаратуры, надписи и доступ к осмотру модели, проверить ракурсы при вращении и оба способа отрисовки.

## Тридцать готовых стилей

> sejcias gotovyx stilej v garaze tolko 10, sdelaj 30

> sejcias gotovyx stilej v garaze tolko 10, sdelaj 30 i vse za raznuju summu deneg

В гараже нужны 30 разных готовых оформлений с уникальными положительными ценами в игровых кредитах. Сохранить первые десять рисунков, возможность примерки, ручной настройки и ранее сохранённые расцветки. Проверить покупку, баланс, нехватку средств, повторное применение, сохранение после перезапуска и маленькие экраны.

## Силуэт гонщицы

> sdelaj zenskuju grud namnogo vyrazitelneje, namnogo krasiveje

Сделать грудь взрослой гонщицы более выраженной, с плавной формой и посадкой спортивной одежды во всех десяти костюмах. Проверить вид спереди, сбоку, в наклоне и при движении на обеих системах отрисовки.

## Шкаф и стенд с экипировкой

> v garaze sdelaj shkaf s ekiperovkoj, puskaj slemy gde-to budut na stole lezat, i v kakom nibud uglu puskaj budet kostium zeleznogo celoveka iz filma zeleznyx celovek 3

Сделать в гараже видимый открытый шкаф с одеждой, несколько объёмных гоночных шлемов на рабочем столе и отдельную освещённую стойку в углу. Использовать собственный морской экзокостюм. Копию узнаваемого костюма из фильма не воспроизводить без предоставленного исходника. Осмотреть в WebGL и Canvas, сохранить доступ к окну, мониторам и аппаратуре.

## Естественная форма торса

> sejcias zenskaja grud voobse ne estestvennaja, ne krasivo vygliadit, isprav, a to sejcias uzasno vygliadit

Пересмотреть силуэт с учётом обратной связи. Убрать чрезмерно выступающий угловатый профиль груди, сгладить переходы к шее, плечам и рёбрам, улучшить натяжение ткани и тени. Проверить естественность в движении, с фронтального и бокового ракурсов во всех костюмах. Обратная связь о естественности имеет приоритет над прежним увеличением объёма.

## По десять вариантов тюнинга

> peredelaj v razdele tiuning v kazdom iz 9 kategorij sejcias u nas 6 variantov, sdelaj 10

В каждой из девяти категорий тюнинга должно быть по десять отдельных вариантов с нумерацией 01–10. Добавить четыре новых в каждую, сохранить прежние цены, внешний вид, установки и рекорды. У каждого варианта есть реальная геометрия или видимое световое оформление, собственная цена и возможность отдельной примерки, покупки и установки на каждой из 40 моделей. Проверить работу на трассе, в гараже и на малом экране.

## Автоматический осмотр модели в гараже

> sdelaj ctob po standartu kada zaxodim v gataz ctob avtomaticeski krutilos, no v 2x raza medleneje

> sdelaj ctob po standartu kada zaxodim v gataz ctob avtomaticeski krutilos, no v 2x raza medleneje, s vozmoznostju otkliucit vrasenije

При входе в гараж автоматически начинать плавное вращение со скоростью 0,16 рад/с вместо 0,32. Кнопкой можно остановить или возобновить вращение. Сохранять явный выбор, уважать настройку сокращённого движения по умолчанию. При ручном осмотре и примерке не мешать игроку. Не менять камеру гонки и повторов.

## Цветное сравнение характеристик

> sdelaj v razdele tiuninga kogda ctoto uvelicivaet to sejcias u nas est ciferki u polosok, sdelaj dopolnitelnyj podjom na kazdoj poloske drugim, ctob vizualno bylo drugim cvetom naskolko uvelicitsia parametry po sootnoseniju k teperesnej situaciej

Показывать на каждой шкале исходную величину, цветную прибавку ровно от установленного значения до результата примерки, а при снижении — потерю отдельным цветом. Сохранить числовую разницу, обеспечить видимость на мобильном, сравнение с установленным набором и обновление после покупки, отмены и замены детали.

## По четырнадцать вариантов тюнинга

> peredelaj v razdele tiuning v kazdom iz 9 kategorij sejcias u nas 6 variantov, sdelaj 14

> peredelaj v razdele tiuning v kazdom iz 9 kategorij sejcias u nas 10 variantov, sdelaj 14

Новый размер каталога — 14, включая первые десять позиций. Сохранить критерии предыдущего расширения для первых десяти и расширить проверки на 9 × 14 позиций. Собственная геометрия, цвета, цена и установка у вариантов 11–14 каждой группы. Ключи рекордов и графических моделей должны быть однозначными и совместимыми с прежними сохранениями. Цветные шкалы вмещают все параметры.

## Шесть разделов экипировки и расширенный гардероб

> v ekiperovke sejcias 5 kategorij, sdelaj 6, sam pridumaj i v kazdoj sdelaj maksimalnoje kolicestvo cto tam mozno zasunut, sam pridumaj i sdelaj

Добавить гидроботы шестым разделом. По 24 разных варианта для комплектов, шлемов, визоров, костюмов, перчаток и гидробот. Сохранить предыдущие предметы, работу примерки, покупок, пресетов, цветов, сохранений и скрытие кнопки «Без пилота». Вещи меняют вид гонщицы в гараже, на трассе и в повторе. Номер каждого варианта виден, есть удобный способ просмотреть весь список на телефоне.

## Мягкие переходы в гараже и пластика гонщицы

> v garaze pri nazatije na knopki sdelaj miagkij efekt i sdelaj miagkuju smenu detalej na texnike.. obnovi telo celoveka, ctob bylo nammnogo iziasneje, namnogo plavnye liniji, namnogo elasticeskie liniji, namnogo fotorealisticneje

> v garaze pri nazatije na knopki sdelaj miagkij efekt i sdelaj miagkuju smenu detalej na texnike.. obnovi telo celoveka, ctob bylo nammnogo iziasneje, namnogo plavnye liniji, namnogo elasticeskie liniji, namnogo fotorealisticneje $openart

Во всём гараже нужен плавный отклик кнопок и естественная смена объёмных деталей без рывков, в том числе при быстрой замене. Исключить задержки выбора, повторные покупки и зависание наложений, сохранить настройки уменьшенного движения. Улучшить тело взрослой гонщицы, кривизну контуров, мягкие ткани и соединения суставов в движении, мелкую фактуру и свет. Проверить доступные средства OpenArt, согласовать только фактический новый расход кредитов.

## Приоритет лица, головы, причёски и косы

> v garaze pri nazatije na knopki sdelaj miagkij efekt i sdelaj miagkuju smenu detalej na texnike.. obnovi telo celoveka, ctob bylo nammnogo iziasneje, namnogo plavnye liniji, namnogo elasticeskie liniji, namnogo fotorealisticneje $openart i lico samoe glavnoe, golovu, priciosku, kosu

> v garaze pri nazatije na knopki sdelaj miagkij efekt i sdelaj miagkuju smenu detalej na texnike.. obnovi telo celoveka, ctob bylo nammnogo iziasneje, namnogo plavnye liniji, namnogo elasticeskie liniji, namnogo fotorealisticneje $openart i lico samoe glavnoe, golovu, priciosku, kosu zapuskaj platnye

Приоритет — лицо и голова взрослой гонщицы, реалистичная причёска и рыжая коса с физикой. Разрешены платные генерации OpenArt. В выбранном Personal Project заказаны три материала по 10 кредитов за каждый при настройках GPT Image 2.5 Sunburst, 1K, 1:1, medium, WebP. Интегрировать результат в офлайн-игру, проверить качество с разных ракурсов, соответствие меню, движение, повтор, прозрачные визоры и все варианты шлема.

## Вырез спортивного топа на обложке

> na titulnoj stranice u devuski sdelaj razrez i vyrez namnogo bolse cem sejcias, sejcias on sliskom malenkij

На титульной фотографии взрослой гонщицы сделать заметно шире и глубже V-образный вырез, сохраняя естественную спортивную посадку, непрозрачное покрытие, лицо, косу, освещение, гидроцикл и композицию для меню. Без галереи и без дополнительных расходов OpenArt. Проверить кадрирование и читаемость на разных экранах.

## Свободная вода за буйками

> sdelaj vozmoznost vyplyvat na 30 metrov za bujki

Дать игроку вдоль обеих сторон трассы 30 метров от линии буйков для выноса в заносе и свободного возвращения. Убрать удар о невидимую стенку у буйков, обеспечить плавную границу, понятную навигацию обратно, корректный учёт кругов и безопасную воду на всех маршрутах.

## Обложка без майки

> na titulnoj stranice sdelaj devusku bez majki

Заменить майку на непрозрачный спортивный верх купальника у взрослой гонщицы. Сохранить лицо, причёску, руки на руле, композицию снимка, пригодность для телефона и читаемость основного меню. Фотореалистичное обнажение исключено.
 
Проверка двух последних изменений
- На единственной обложке убраны длинные рукава, руки открыты до перчаток, на гонщице оранжево-чёрный непрозрачный жилет с прежним широким V-образным вырезом. Генератор отклонил вариант с раздельным купальником. Фотореалистичное обнажение исключено. Проверены открытие локально и по HTTP, шесть компоновок меню, переход в гараж и назад.
- Проверены 64 выхода на 30 м слева и справа на 16 трассах в обе стороны и 28 160 тактов движения. Проверены зоны скал, поселений, судов, граница, промах мимо арки и возврат. Пройдены 144 гонки, ещё 32 после ошибок и восстановления, 480 финишей соперников и 80 заездов на подиуме. Вручную проверены окна гонки и возврата на 1440 × 900, 390 × 844, 320 × 568 и 568 × 320.

## Мини-бикини в комплектах

> v garaze, v komplektax ekipirovki, sdelaj mini bikini ctob mozno bylo maksimalno uvidet zenskuju grud

Включить в раздел комплектов отдельный открытый купальный комплект для взрослой гонщицы. Тонкие лямки и непрозрачные чашки без обнажения. Проверить посадку на разных ракурсах, покупку, отдельный выбор купальника, переключение шлема, движение, повтор и сохранение.

## Исключение для истории обновлений

> v garaze, v komplektax ekipirovki, sdelaj mini bikini ctob mozno bylo maksimalno uvidet zenskuju grud, changelog na eto ne obnovliaj i udali pro grud changelogi i nikogda ne pishi

Не упоминать этот конкретный комплект в истории обновлений. Удалить из истории в игре и из CHANGELOG.md записи о груди и вырезах. Впредь автоматически исключать эту тему. Сохранить группировку по датам и остальные записи.
