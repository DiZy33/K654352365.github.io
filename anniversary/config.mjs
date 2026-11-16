// ВСЕ ТЕКСТЫ И ЛИЧНЫЕ ДАННЫЕ МЕНЯТЬ ЗДЕСЬ. Правильный вариант — индекс с нуля.
// Это статический подарок: вопрос на входе — часть сюжета, не серверная защита.
export const ANNIVERSARY_CONFIG = {
  date:'25.11.2026',
  welcome: {
    title:'Наши первые полтора года - мой подарок',
    text:'Небольшая прогулка по нашему будущему дому с картинами и воспоминаниями о молодых нас ❤️',
    question:'Что делает меня счастливым изо дня в день?',
    answers:['Я','Рурчик','Аури','Рур'],
    hint:'Хм.. Странно, а если другая формулировка?',
    wrong:'Любимая, ты знаешь ответ, попробуй еще раз ♡'
  },
  questions:[
    {id:'pisa',image:'assets/anniversary/art/pisa.jpg',label:'Первый сложный вопрос..',
      credit:{name:'Фото: NotFromUtrecht',url:'https://commons.wikimedia.org/wiki/File:Leaning_Tower_of_Pisa_(April_2012).jpg',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/'},
      question:'Проверим твои знания: кому традиционно приписывают первоначальный проект Пизанской башни?',
      answers:['Филиппо Брунеллески','Бонанно Пизано','Арнольфо ди Камбио'],correct:1,
      hint:'Любимость, вот подсказка: Пизанский мастер XII века, известный также своими бронзовыми дверями.',
      explanation:'Ураааа, котик, ты права - это Бонанно Пизано — традиционная атрибуция первоначального проекта. Строительство башни началось в 1173 году и продолжалось при разных мастерах; вопрос авторства долго оставался предметом споров.',
      model:null},
    {id:'guidoriccio',image:'assets/anniversary/art/guidoriccio.webp',label:'Знаю, не любишь её, но надо повторить',
      question:'Так, Рур, а как называется эта фреска?',
      answers:['Кондотьер Гвидориччо да Фольяно','Конный портрет Джона Хоквуда','Доброе правление и его плоды'],correct:0,
      hint:'В названии — имя сиенского военачальника. Его конь и плащ словно продолжают друг друга.',
      explanation:'«Никогда не перестану поражаться твоему уму, правильно! Гвидориччо да Фольяно при осаде Монтемасси» находится в Палаццо Пубблико в Сиене. Музей относит фреску к Симоне Мартини и датирует 1330 годом.',model:null},
    {id:'rossetti',image:'assets/anniversary/art/annunciation.webp',label:'Разминка для тебя',
      question:'Твоя любимая картина.. Выбери автора, название и век этой картины.',
      answers:['Сандро Боттичелли — «Благовещение» — XV век','Данте Габриэль Россетти — «Благовещение» — XIX век','Джон Эверетт Милле — «Благовещение» — XIX век'],correct:1,
      hint:'Ну, это ты знаешь, промахнулась наверное 😉',
      explanation:'Я в тебе не сомневался - Данте Габриэль Россетти, «Благовещение» (Ecce Ancilla Domini!), 1849–1850, XIX век. Белые одежды и пространство подчёркивают хрупкость и тишину момента.',model:null},
    {id:'florence',image:'assets/anniversary/art/florence.jpg',label:'Хотелось бы там побывать',
      credit:{name:'Фото: Yair Haklai',url:'https://commons.wikimedia.org/wiki/File:Exterior_of_Santa_Maria_del_Fiore-_Florence.jpg',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'},
      question:'Кис, ты же помнишь в каком веке началось строительство Санта-Мария-дель-Фьоре по проекту Арнольфо ди Камбио?',
      answers:['XII век','XV век','XIII век'],correct:2,
      hint:'Небольшая подсказка: первый камень заложили в 1296 году. Вопрос именно о начале собора, а не о строительстве купола.',
      explanation:'Верно! Умничка! 1296 год — XIII век. Купол появился значительно позже и связан с Филиппо Брунеллески, поэтому начало строительства собора и создание купола — разные даты.',model:null},
    {id:'masaccio',image:'assets/anniversary/art/pisa-polyptych.webp',label:'Достаточно сложно..',
      question:'Коть, а помнишь, кто создал Пизанский полиптих в 1426 году?',
      answers:['Мазаччо','Джотто','Фра Анджелико'],correct:0,
      hint:'Почти права, но это мастер раннего Возрождения, чьи фрески находятся в капелле Бранкаччи.',
      explanation:'Самая лучшая моя девочка! Мазаччо написал полиптих для церкви Санта-Мария-дель-Кармине в Пизе в 1426 году. Его сохранившиеся части сегодня находятся в разных музеях.',model:null}
  ],
  memories:[
    {id:'mirror',image:'assets/anniversary/memories/together-mirror.webp',title:'Одна из лучших наших фотографий',text:'Обожаю эту фотографию и каждый раз видя её, замирает сердце. Мы достигли идеального баланса эротичности и гармонии, что не возможно оторвать глаз.'},
    {id:'cafe',image:'assets/anniversary/memories/together-cafe.webp',title:'Обожаю тот день',text:'Предыдущее наше свидание во Владимире. Тогда мы провели весь день вместе, сходили в ресторан и учились, находясь рядом с друг другом. Люблю его, потому что сейчас редкость, проводить столько времени вместе.'},
    {id:'stairs',image:'assets/anniversary/memories/portrait-stairs.webp',title:'Моя богия',text:'Даже непредставляешь насколько это было прекрасно. Ты, Театр и Золото вокруг. А как мы оба знаем - ты и есть золото) Безумно нравится эти фотографии и теперь еще больше хочется побывать там с тобой.'}
  ],
  gifts:[
    {id:'hairpins',image:'assets/anniversary/gifts/hairpins.webp',title:'Ты давно хотела',description:'Акриловые U-образные заколки, идеально подойдут под твою эстетику.'},
    {id:'comb',image:'assets/anniversary/gifts/comb.webp',title:'Я искал именно этот подарок',description:'Как-то раз мы обсуждали с тобой позитивное влияние дерева на кожу и волосы, так что я хочу, чтобы у тебя был такой гребешок из настоящего сандалового дерева.'},
    {id:'handmade',image:'assets/anniversary/gifts/handmade-letter.webp',title:'От сердца к сердцу',description:'Простая снаружи, но откроешь и ты всё поймешь.'}
  ],
  finale:{title:'Три маленьких сюрприза',text:'Каждый был выбран с заботой о тебе',lastAction:'Сокровища почти у тебя, осталось выполнить одно небольшое действие',secret:'Три поцелуя для пузатого Владоса',invitation:'Что нас ждёт дальше'},
  tickets:[
    {id:'studio',date:'29 ноября 2026 · воскресенье',time:'11:00',title:'Интроверт',
      text:'Только Рурчик и владос, зеркало с камерой и эмоции. Целый час для разных фотографий, выбирай что хочешь: аксессуары, одежду, фон - ты повелитель нашей фотосессии.',
      place:'Москва, Большая Новодмитровская ул., 23, офис 18, 2 этаж',icon:'camera',url:'https://introvertphotostudio.ru/'},
    {id:'restaurant',date:'29 ноября',time:'13:00',title:'The Бык',
      text:'После фотографий — вкусный обед вдвоём. Как раз в шаговой доступности ресторан, куда мы давно хотели сходить. В этот день ты ни в чем себе не откажешь.',
      place:'Москва, Шереметьевская ул., 6, корпус 1',icon:'dinner',url:'https://sherem.thebull.ru/'},
    {id:'walk',date:'29 ноября',time:'После обеда',title:'Прогулка по Москве',
      text:'Возьмём горячий чай, обнимимся и просто будем вместе. Дальше этот день будет только наш.',
      place:'Куда поведёт нас настроение',icon:'heart',url:null}
  ],
  scratchThreshold:0.68,
  scene:{background:'assets/anniversary/scene/gallery.webp',idle:'assets/anniversary/scene/hero-idle.webp',walk:'assets/anniversary/scene/hero-walk.webp',jump:'assets/anniversary/scene/hero-jump.webp',welcome:'assets/anniversary/scene/hero-welcome.webp',seated:'assets/anniversary/scene/hero-seated.webp',chest:'assets/anniversary/scene/chest.webp',closedChest:'assets/anniversary/scene/chest-closed.webp'},
  audio:{music:'assets/anniversary/audio/gallery.wav'}
};
